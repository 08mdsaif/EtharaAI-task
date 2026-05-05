const router  = require('express').Router();
const { body, validationResult } = require('express-validator');
const Task    = require('../models/Task');
const Project = require('../models/Project');
const { auth } = require('../middleware/auth');
const validate = (req, res, next) => {
  const errs = validationResult(req);
  if (!errs.isEmpty()) return res.status(400).json({ errors: errs.array() });
  next();
};
const populateTask = (q) =>
  q.populate('assignee',  'name email role')
   .populate('createdBy', 'name email role')
   .populate('comments.user', 'name email role');
const getProjectAccess = async (projectId, userId) => {
  const p = await Project.findById(projectId);
  if (!p) return null;
  const ownerId = p.owner.toString();
  const isOwner = ownerId === userId.toString();
  const member  = p.members.find(m => m.user.toString() === userId.toString());
  if (!isOwner && !member) return null;
  return { project: p, isOwner, memberRole: member?.role };
};
router.get('/me/all', auth, async (req, res) => {
  try {
    const tasks = await populateTask(
      Task.find({ assignee: req.user._id })
          .populate('project', 'name color')
          .sort({ dueDate: 1, priority: -1 })
    );
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/project/:projectId', auth, async (req, res) => {
  try {
    const access = await getProjectAccess(req.params.projectId, req.user._id);
    if (!access) return res.status(403).json({ message: 'Access denied' });
    const filter = { project: req.params.projectId };
    if (req.query.status)   filter.status   = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.assignee) filter.assignee = req.query.assignee;
    const tasks = await populateTask(
      Task.find(filter).sort({ order: 1, createdAt: -1 })
    );
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await populateTask(
      Task.findById(req.params.id).populate('project', 'name color members owner')
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const access = await getProjectAccess(task.project._id, req.user._id);
    if (!access) return res.status(403).json({ message: 'Access denied' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.post('/', auth, [
  body('title').trim().isLength({ min: 2 }).withMessage('Title required (min 2 chars)'),
  body('project').notEmpty().withMessage('project ID required'),
  body('status').optional().isIn(['todo','in-progress','review','done']),
  body('priority').optional().isIn(['low','medium','high','critical']),
], validate, async (req, res) => {
  try {
    const access = await getProjectAccess(req.body.project, req.user._id);
    if (!access) return res.status(403).json({ message: 'Access denied' });
    const { title, description, status, priority, assignee, dueDate, tags, project } = req.body;
    const newTask = await Task.create({
      title, description, status, priority, dueDate,
      tags:      tags || [],
      assignee:  assignee || null,
      project,
      createdBy: req.user._id,
      order:     await Task.countDocuments({ project }),
    });
    const task = await populateTask(Task.findById(newTask._id));
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.put('/:id', auth, async (req, res) => {
  try {
    const task   = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const access = await getProjectAccess(task.project, req.user._id);
    if (!access) return res.status(403).json({ message: 'Access denied' });
    const isProjectAdmin = access.isOwner || access.memberRole === 'admin' || req.user.role === 'admin';
    const isAssignee     = task.assignee?.toString() === req.user._id.toString();
    if (!isProjectAdmin && !isAssignee)
      return res.status(403).json({ message: 'You can only update tasks assigned to you' });
    const allowed = isProjectAdmin
      ? ['title','description','status','priority','assignee','dueDate','tags','order']
      : ['status'];   
    allowed.forEach(f => { if (req.body[f] !== undefined) task[f] = req.body[f]; });
    await task.save();
    const populated = await populateTask(Task.findById(task._id));
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.delete('/:id', auth, async (req, res) => {
  try {
    const task   = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const access = await getProjectAccess(task.project, req.user._id);
    if (!access) return res.status(403).json({ message: 'Access denied' });
    const isProjectAdmin = access.isOwner || access.memberRole === 'admin' || req.user.role === 'admin';
    const isCreator      = task.createdBy.toString() === req.user._id.toString();
    if (!isProjectAdmin && !isCreator)
      return res.status(403).json({ message: 'Only the task creator or a project admin can delete tasks' });
    await task.deleteOne();
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.post('/:id/comments', auth, [
  body('text').trim().isLength({ min: 1 }).withMessage('Comment text required'),
], validate, async (req, res) => {
  try {
    const task   = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const access = await getProjectAccess(task.project, req.user._id);
    if (!access) return res.status(403).json({ message: 'Access denied' });
    task.comments.push({ user: req.user._id, text: req.body.text });
    await task.save();
    await task.populate('comments.user', 'name email role');
    res.status(201).json(task.comments[task.comments.length - 1]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.delete('/:id/comments/:commentId', auth, async (req, res) => {
  try {
    const task    = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const comment = task.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (comment.user.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Can only delete your own comments' });
    comment.deleteOne();
    await task.save();
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
module.exports = router;
