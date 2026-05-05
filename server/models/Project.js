const mongoose = require('mongoose');
const memberSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role:     { type: String, enum: ['admin','member'], default: 'member' },
  joinedAt: { type: Date, default: Date.now },
});
const projectSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  status:      { type: String, enum: ['active','completed','on-hold','archived'], default: 'active' },
  priority:    { type: String, enum: ['low','medium','high','critical'],          default: 'medium' },
  color:       { type: String, default: '#6366f1' },
  owner:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members:     [memberSchema],
  deadline:    { type: Date },
  tags:        [{ type: String, trim: true }],
}, { timestamps: true });
projectSchema.index({ owner: 1 });
projectSchema.index({ 'members.user': 1 });
module.exports = mongoose.model('Project', projectSchema);
