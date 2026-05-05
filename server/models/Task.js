const mongoose = require('mongoose');
const commentSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text:      { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now },
});
const taskSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  status:      { type: String, enum: ['todo','in-progress','review','done'], default: 'todo' },
  priority:    { type: String, enum: ['low','medium','high','critical'],     default: 'medium' },
  project:     { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  assignee:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',    default: null },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
  dueDate:     { type: Date },
  completedAt: { type: Date, default: null },
  tags:        [{ type: String, trim: true }],
  comments:    [commentSchema],
  order:       { type: Number, default: 0 },
}, { timestamps: true });
taskSchema.pre('save', function () {
  if (this.isModified('status')) {
    if (this.status === 'done' && !this.completedAt) {
      this.completedAt = new Date();
    } else if (this.status !== 'done') {
      this.completedAt = null;
    }
  }
});
taskSchema.index({ project: 1, status: 1 });
taskSchema.index({ assignee: 1, status: 1 });
taskSchema.index({ dueDate: 1 });
taskSchema.index({ project: 1, order: 1 });
module.exports = mongoose.model('Task', taskSchema);
