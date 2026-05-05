const jwt  = require('jsonwebtoken');
const User = require('../models/User');
const secret = () => process.env.JWT_SECRET;
const auth = async (req, res, next) => {
  try {
    const header = req.header('Authorization') || '';
    const token  = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'No token — authorisation denied' });
    const decoded = jwt.verify(token, secret());
    const user    = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ message: 'User no longer exists' });
    req.user  = user;
    req.token = token;
    next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
    res.status(401).json({ message: msg });
  }
};
const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin')
    return res.status(403).json({ message: 'Admin access required' });
  next();
};
const generateToken = (id) =>
  jwt.sign({ id }, secret(), { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
module.exports = { auth, adminOnly, generateToken };
