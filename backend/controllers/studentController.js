const Student = require('../models/Student');
const { generateToken } = require('../middleware/auth');

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const student = await Student.create({ name, email, password });
    const token = generateToken(student._id, 'student');

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: { id: student._id, name: student.name, email: student.email, role: 'student' }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const student = await Student.findOne({ email });
    if (!student || !(await student.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(student._id, 'student');

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: { id: student._id, name: student.name, email: student.email, role: 'student' }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};