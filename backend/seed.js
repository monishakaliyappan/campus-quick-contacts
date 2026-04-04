process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Admin = require('./models/Admin');
const Contact = require('./models/Contact');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/campus_quick_contacts';

const seedData = async () => {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  // Create admin
  await Admin.deleteMany({});
  await Admin.create({
    name: 'Campus Admin',
    email: process.env.ADMIN_EMAIL || 'admin@campus.edu',
    password: process.env.ADMIN_PASSWORD || 'admin123',
    role: 'admin'
  });
  console.log('✅ Admin created: admin@campus.edu / admin123');

  // Seed contacts
  await Contact.deleteMany({});
  const contacts = [
    { name: 'Security Control Room', department: 'Campus Security', phone: '+91-9876543210', email: 'security@campus.edu', serviceCategory: 'Emergency Contacts' },
    { name: 'Medical Center', department: 'Health Services', phone: '+91-9876543211', email: 'health@campus.edu', serviceCategory: 'Emergency Contacts' },
    { name: 'Fire Safety', department: 'Safety Department', phone: '101', email: 'fire@campus.edu', serviceCategory: 'Emergency Contacts' },
    { name: 'Admissions Office', department: 'Administration', phone: '+91-9876543220', email: 'admissions@campus.edu', serviceCategory: 'Campus Services' },
    { name: 'Library Help Desk', department: 'Library', phone: '+91-9876543221', email: 'library@campus.edu', serviceCategory: 'Campus Services' },
    { name: 'Examination Cell', department: 'Academics', phone: '+91-9876543222', email: 'exams@campus.edu', serviceCategory: 'Campus Services' },
    { name: 'Housekeeping Supervisor', department: 'Facility Management', phone: '+91-9876543230', email: 'housekeeping@campus.edu', serviceCategory: 'Cleanliness Services' },
    { name: 'Waste Management', department: 'Sanitation', phone: '+91-9876543231', email: 'waste@campus.edu', serviceCategory: 'Cleanliness Services' },
    { name: 'Electrical Maintenance', department: 'Engineering', phone: '+91-9876543240', email: 'electrical@campus.edu', serviceCategory: 'Electrical Services' },
    { name: 'Generator Room', department: 'Power Management', phone: '+91-9876543241', email: 'power@campus.edu', serviceCategory: 'Electrical Services' },
    { name: 'Bus Coordinator', department: 'Transport', phone: '+91-9876543250', email: 'transport@campus.edu', serviceCategory: 'Bus Services' },
    { name: 'Route Manager', department: 'Transport', phone: '+91-9876543251', email: 'routes@campus.edu', serviceCategory: 'Bus Services' },
    { name: 'IT Help Desk', department: 'Information Technology', phone: '+91-9876543260', email: 'it@campus.edu', serviceCategory: 'WiFi Services' },
    { name: 'Network Administrator', department: 'Information Technology', phone: '+91-9876543261', email: 'network@campus.edu', serviceCategory: 'WiFi Services' },
  ];

  await Contact.insertMany(contacts);
  console.log('✅ Sample contacts seeded');

  await mongoose.disconnect();
  console.log('Seeding complete!');
};

seedData().catch(console.error);