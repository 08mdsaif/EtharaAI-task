const router  = require('express').Router();
const { body, validationResult } = require('express-validator');
const Project = require('../models/Project');
const Task    = require('../models/Task');
const User    = require('../models/User');
const { auth } = require('../middleware/auth');
const validate = (req, res, next) => {
  const errs = validationResult(req);
  if (!errs.isEmpty()) return res.status(400).json({ errors: errs.array() });
  next();
};
const populateProject = (q) =>
  q.populate('owner', 'name email role')
   .populate('members.user', 'name email role');
const isMember  = (p, uid) =>
  p.owner._id.toString() === uid.toString() ||
  p.members.some(m => m.user._id.toString() === uid.toString());
const isProjectAdmin = (p, uid) =>
  p.owner._id.toString() === uid.toString() ||
  p.members.some(m => m.user._id.toString() === uid.toString() && m.role === 'admin');
const taskCounts = async (projectId) => {
  const rows = await Task.aggregate([
    { $match: { project: projectId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const counts = { todo: 0, 'in-progress': 0, review: 0, done: 0, total: 0 };
  rows.forEach(r => { counts[r._id] = r.count; counts.total += r.count; });
  return counts;
};
router.get('/', auth, async (req, res) => {
  try {
    const projects = await populateProject(
      Project.find({ $or: [{ owner: req.user._id }, { 'members.user': req.user._id }] })
             .sort({ updatedAt: -1 })
    );
    const withCounts = await Promise.all(
      projects.map(async p => ({
        ...p.toObject(),
        taskCounts: await taskCounts(p._id),
      }))
    );
    res.json(withCounts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/:id', auth, async (req, res) => {
  try {
    const p = await populateProject(Project.findById(req.params.id));
    if (!p || !isMember(p, req.user._id))
      return res.status(404).json({ message: 'Project not found or access denied' });
    res.json({ ...p.toObject(), taskCounts: await taskCounts(p._id) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.post('/', auth, [
  body('name').trim().isLength({ min: 2 }).withMessage('Name required (min 2 chars)'),
  body('status').optional().isIn(['active','completed','on-hold','archived']),
  body('priority').optional().isIn(['low','medium','high','critical']),
], validate, async (req, res) => {
  try {
    const { name, description, status, priority, deadline, tags, color } = req.body;
    const p = await Project.create({
      name, description, status, priority, deadline, tags, color,
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'admin' }],
    });
    await populateProject(Project.findById(p._id)).then(full => res.status(201).json(full));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.put('/:id', auth, async (req, res) => {
  try {
    const p = await populateProject(Project.findById(req.params.id));
    if (!p) return res.status(404).json({ message: 'Project not found' });
    if (!isProjectAdmin(p, req.user._id) && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Project admin access required' });
    const allowed = ['name','description','status','priority','deadline','tags','color'];
    allowed.forEach(f => { if (req.body[f] !== undefined) p[f] = req.body[f]; });
    await p.save();
    res.json(p);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.delete('/:id', auth, async (req, res) => {
  try {
    const p = await Project.findById(req.params.id);
    if (!p) return res.status(404).json({ message: 'Project not found' });
    if (p.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Only the project owner can delete it' });
    await Task.deleteMany({ project: p._id });
    await p.deleteOne();
    res.json({ message: 'Project and its tasks deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.post('/:id/members', auth, [
  body('userId').notEmpty().withMessage('userId required'),
  body('role').optional().isIn(['admin','member']),
], validate, async (req, res) => {
  try {
    const p = await populateProject(Project.findById(req.params.id));
    if (!p) return res.status(404).json({ message: 'Project not found' });
    if (!isProjectAdmin(p, req.user._id) && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Project admin access required' });
    const { userId, role } = req.body;
    if (!(await User.findById(userId)))
      return res.status(404).json({ message: 'User not found' });
    if (p.members.some(m => m.user._id.toString() === userId))
      return res.status(400).json({ message: 'User is already a member' });
    p.members.push({ user: userId, role: role || 'member' });
    await p.save();
    await p.populate('members.user', 'name email role');
    res.json(p);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.delete('/:id/members/:userId', auth, async (req, res) => {
  try {
    const p = await Project.findById(req.params.id);
    if (!p) return res.status(404).json({ message: 'Project not found' });
    if (!isProjectAdmin(p, req.user._id) && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Project admin access required' });
    if (p.owner.toString() === req.params.userId)
      return res.status(400).json({ message: 'Cannot remove the project owner' });
    p.members = p.members.filter(m => m.user.toString() !== req.params.userId);
    await p.save();
    res.json({ message: 'Member removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.patch('/:id/members/:userId/role', auth, [
  body('role').isIn(['admin','member']),
], validate, async (req, res) => {
  try {
    const p = await Project.findById(req.params.id);
    if (!p) return res.status(404).json({ message: 'Project not found' });
    if (p.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Only the owner can change roles' });
    const member = p.members.find(m => m.user.toString() === req.params.userId);
    if (!member) return res.status(404).json({ message: 'Member not found' });
    member.role = req.body.role;
    await p.save();
    res.json({ message: 'Role updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
module.exports = router;
