const router  = require('express').Router();
const Task    = require('../models/Task');
const Project = require('../models/Project');
const User    = require('../models/User');
const { auth } = require('../middleware/auth');
router.get('/', auth, async (req, res) => {
  try {
    const uid = req.user._id;
    const now = new Date();
    const projects = await Project.find({
      $or: [{ owner: uid }, { 'members.user': uid }],
    });
    const pIds = projects.map(p => p._id);
    const [statusRows, myTasks, overdueTasks, recentTasks, tasksPerUser] = await Promise.all([
      Task.aggregate([
        { $match: { project: { $in: pIds } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Task.find({ assignee: uid, status: { $ne: 'done' } })
          .populate('project', 'name color')
          .sort({ dueDate: 1, priority: -1 })
          .limit(8),
      Task.find({ project: { $in: pIds }, dueDate: { $lt: now }, status: { $ne: 'done' } })
          .populate('project', 'name color')
          .populate('assignee', 'name email')
          .sort({ dueDate: 1 })
          .limit(10),
      Task.find({ project: { $in: pIds } })
          .populate('project', 'name color')
          .populate('assignee', 'name email')
          .populate('createdBy', 'name email')
          .sort({ updatedAt: -1 })
          .limit(6),
      req.user.role === 'admin'
        ? Task.aggregate([
            { $match: { project: { $in: pIds }, assignee: { $ne: null } } },
            { $group: { _id: '$assignee', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 8 },
            { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
            { $unwind: '$user' },
            { $project: { count: 1, 'user.name': 1, 'user.email': 1 } },
          ])
        : Promise.resolve([]),
    ]);
    const taskStats = { todo: 0, 'in-progress': 0, review: 0, done: 0, total: 0 };
    statusRows.forEach(r => { taskStats[r._id] = r.count; taskStats.total += r.count; });
    const projectStats = {
      total:     projects.length,
      active:    projects.filter(p => p.status === 'active').length,
      completed: projects.filter(p => p.status === 'completed').length,
      onHold:    projects.filter(p => p.status === 'on-hold').length,
    };
    const adminStats = req.user.role === 'admin' ? {
      totalUsers:    await User.countDocuments(),
      totalProjects: await Project.countDocuments(),
      totalTasks:    await Task.countDocuments(),
    } : null;
    res.json({
      taskStats,
      projectStats,
      myTasks,
      overdueTasks,
      recentTasks,
      tasksPerUser,
      adminStats,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
module.exports = router;
