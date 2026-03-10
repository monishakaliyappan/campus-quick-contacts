const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Contact name is required'],
    trim: true
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  serviceCategory: {
    type: String,
    required: [true, 'Service category is required'],
    enum: [
      'Emergency Contacts',
      'Campus Services',
      'Cleanliness Services',
      'Electrical Services',
      'Bus Services',
      'WiFi Services'
    ]
  },
  isPublic: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Contact', contactSchema);