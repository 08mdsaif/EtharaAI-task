
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('./models/User');
const Project  = require('./models/Project');
const Task     = require('./models/Task');
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/projectflow';
async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected – wiping existing demo data…');
  await User.deleteMany({});
  await Project.deleteMany({});
  await Task.deleteMany({});
  const [admin, alice, bob] = await User.create([
    { name: 'Admin User',  email: 'admin@demo.com',  password: 'admin123',  role: 'admin'  },
    { name: 'Alice Dev',   email: 'alice@demo.com',  password: 'alice123',  role: 'member' },
    { name: 'Bob Design',  email: 'bob@demo.com',    password: 'bob12345',  role: 'member' },
  ]);
  console.log('✅ Users created');
  const [website, api] = await Project.create([
    {
      name: 'Website Redesign',
      description: 'Complete overhaul of the company website with modern UI/UX.',
      status: 'active', priority: 'high', color: '#6366f1',
      owner: admin._id,
      members: [
        { user: admin._id, role: 'admin' },
        { user: alice._id, role: 'member' },
        { user: bob._id,   role: 'member' },
      ],
      deadline: new Date(Date.now() + 60 * 24 * 3600 * 1000),
      tags: ['design', 'frontend'],
    },
    {
      name: 'API Integration',
      description: 'Integrate Stripe + Analytics APIs with robust error handling.',
      status: 'active', priority: 'critical', color: '#f59e0b',
      owner: alice._id,
      members: [
        { user: alice._id, role: 'admin' },
        { user: admin._id, role: 'member' },
      ],
      deadline: new Date(Date.now() + 30 * 24 * 3600 * 1000),
      tags: ['backend', 'api'],
    },
  ]);
  console.log('✅ Projects created');
  const past  = (d) => new Date(Date.now() - d * 24 * 3600 * 1000);
  const future= (d) => new Date(Date.now() + d * 24 * 3600 * 1000);
  await Task.create([
    { title: 'Design homepage mockup', description: 'Figma wireframes for hero + nav', status: 'done',        priority: 'high',     project: website._id, assignee: bob._id,   createdBy: admin._id, dueDate: past(5),    completedAt: past(6) },
    { title: 'Implement navigation',   description: 'Responsive nav with mobile drawer', status: 'in-progress', priority: 'high',   project: website._id, assignee: alice._id, createdBy: admin._id, dueDate: future(10) },
    { title: 'Write unit tests',       description: '80 % coverage on React components',  status: 'todo',       priority: 'medium',  project: website._id, assignee: alice._id, createdBy: admin._id, dueDate: future(20) },
    { title: 'SEO meta tags',          description: 'Add OG + Twitter card meta tags',    status: 'todo',       priority: 'low',     project: website._id, assignee: bob._id,   createdBy: admin._id, dueDate: future(25) },
    { title: 'Performance audit',      description: 'Lighthouse score ≥ 90',              status: 'review',     priority: 'medium',  project: website._id, assignee: admin._id, createdBy: admin._id, dueDate: past(2)  },
    { title: 'Set up Stripe gateway',  description: 'Webhooks + test mode integration',  status: 'in-progress', priority: 'critical', project: api._id, assignee: alice._id, createdBy: alice._id, dueDate: future(7) },
    { title: 'Analytics dashboard API',description: 'GA4 data API endpoints',            status: 'review',     priority: 'medium',  project: api._id, assignee: admin._id, createdBy: alice._id, dueDate: past(3)  },
    { title: 'Error handling middleware',description:'Global Express error handler',      status: 'todo',       priority: 'high',    project: api._id, assignee: alice._id, createdBy: alice._id, dueDate: past(1)  },
  ]);
  console.log('✅ Tasks created');
  console.log('\n🎉 Seed complete!');
  console.log('   admin@demo.com  / admin123');
  console.log('   alice@demo.com  / alice123');
  console.log('   bob@demo.com    / bob12345');
  process.exit(0);
}
seed().catch((e) => { console.error(e); process.exit(1); });
