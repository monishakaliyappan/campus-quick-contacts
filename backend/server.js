const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(cors({
  origin: function(origin, callback) {
    const allowedOrigins = [
      'http://localhost:3000',
      'https://campus-quick-contacts.vercel.app',
      process.env.FRONTEND_URL
    ];
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, true);
    }
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/admins', require('./routes/adminRoutes'));
app.use('/api/contacts', require('./routes/contactRoutes'));
app.use('/api/queries', require('./routes/queryRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Campus Quick Contacts API is running' });
});

app.get('/seed-now', async (req, res) => {
  try {
    const Admin = require('./models/Admin');
    await Admin.deleteMany({});
    await Admin.create({ 
      name: 'Admin', 
      email: 'admin@campus.edu', 
      password: 'admin123',
      role: 'admin' 
    });
    res.json({ success: true, message: 'Admin created successfully!' });
  } catch(err) {
    res.json({ success: false, message: err.message });
  }
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || 'Internal server error' });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/campus_quick_contacts';
const PORT = process.env.PORT || 5000;

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

module.exports = app;