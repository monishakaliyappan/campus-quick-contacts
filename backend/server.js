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
    const Contact = require('./models/Contact');
    const ServiceCategory = require('./models/ServiceCategory');

    await Admin.deleteMany({});
    await Admin.create({ 
      name: 'Admin', 
      email: 'admin@campus.edu', 
      password: 'admin123',
      role: 'admin' 
    });

    await ServiceCategory.deleteMany({});
    await ServiceCategory.insertMany([
      { category_name: 'Emergency Contacts', description: 'Urgent help and emergency services', icon: '🚨' },
      { category_name: 'Campus Services', description: 'General administrative services', icon: '🏛️' },
      { category_name: 'Cleanliness Services', description: 'Housekeeping and sanitation', icon: '🧹' },
      { category_name: 'Electrical Services', description: 'Power and electrical maintenance', icon: '⚡' },
      { category_name: 'Bus Services', description: 'Campus transportation routes', icon: '🚌' },
      { category_name: 'WiFi Services', description: 'Internet and network support', icon: '📶' },
    ]);

    await Contact.deleteMany({});
    await Contact.insertMany([
      { name: 'Security Control Room', department: 'Security', phone: '+91-9876543210', email: 'security@campus.edu', serviceCategory: 'Emergency Contacts' },
      { name: 'Medical Center', department: 'Health Services', phone: '+91-9876543211', email: 'medical@campus.edu', serviceCategory: 'Emergency Contacts' },
      { name: 'Fire Safety Officer', department: 'Safety', phone: '+91-9876543212', email: 'fire@campus.edu', serviceCategory: 'Emergency Contacts' },
      { name: 'Principal Office', department: 'Administration', phone: '+91-9876543213', email: 'principal@campus.edu', serviceCategory: 'Campus Services' },
      { name: 'Admission Office', department: 'Administration', phone: '+91-9876543214', email: 'admission@campus.edu', serviceCategory: 'Campus Services' },
      { name: 'Library Desk', department: 'Library', phone: '+91-9876543215', email: 'library@campus.edu', serviceCategory: 'Campus Services' },
      { name: 'Housekeeping Supervisor', department: 'Housekeeping', phone: '+91-9876543216', email: 'housekeeping@campus.edu', serviceCategory: 'Cleanliness Services' },
      { name: 'Waste Management', department: 'Sanitation', phone: '+91-9876543217', email: 'waste@campus.edu', serviceCategory: 'Cleanliness Services' },
      { name: 'Electrical Supervisor', department: 'Electrical', phone: '+91-9876543218', email: 'electrical@campus.edu', serviceCategory: 'Electrical Services' },
      { name: 'Generator Room', department: 'Power', phone: '+91-9876543219', email: 'generator@campus.edu', serviceCategory: 'Electrical Services' },
      { name: 'Bus Stand Office', department: 'Transport', phone: '+91-9876543220', email: 'transport@campus.edu', serviceCategory: 'Bus Services' },
      { name: 'Transport Manager', department: 'Transport', phone: '+91-9876543221', email: 'transport.mgr@campus.edu', serviceCategory: 'Bus Services' },
      { name: 'IT Help Desk', department: 'Information Technology', phone: '+91-9876543222', email: 'it@campus.edu', serviceCategory: 'WiFi Services' },
      { name: 'Network Administrator', department: 'IT', phone: '+91-9876543223', email: 'network@campus.edu', serviceCategory: 'WiFi Services' },
    ]);

    res.json({ success: true, message: 'Admin + Categories + 14 Contacts created!' });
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