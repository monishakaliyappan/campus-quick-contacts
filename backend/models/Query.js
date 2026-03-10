const mongoose = require('mongoose');

const querySchema = new mongoose.Schema({
  role: {
    type: String,
    required: [true, 'Role is required'],
    enum: ['student', 'visitor']
  },
  name: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  serviceType: {
    type: String,
    required: [true, 'Service type is required'],
    enum: [
      'Emergency Contacts',
      'Campus Services',
      'Cleanliness Services',
      'Electrical Services',
      'Bus Services',
      'WiFi Services'
    ]
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true,
    minlength: [10, 'Message must be at least 10 characters']
  },
  status: {
    type: String,
    default: 'Pending',
    enum: ['Pending', 'Resolved']
  },
  adminNotes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Query', querySchema);