const Query = require('../models/Query');

exports.createQuery = async (req, res) => {
  try {
    const { role, name, email, serviceType, message } = req.body;
    if (!role || !serviceType || !message) {
      return res.status(400).json({ success: false, message: 'Role, service type, and message are required' });
    }
    if (message.length < 10) {
      return res.status(400).json({ success: false, message: 'Message must be at least 10 characters' });
    }

    const query = await Query.create({ role, name, email, serviceType, message });
    res.status(201).json({ success: true, message: 'Query submitted successfully', data: query });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllQueries = async (req, res) => {
  try {
    const { status, role } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (role) filter.role = role;

    const queries = await Query.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: queries.length, data: queries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateQueryStatus = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    if (!status || !['Pending', 'Resolved'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Valid status (Pending/Resolved) is required' });
    }

    const query = await Query.findByIdAndUpdate(
      req.params.id,
      { status, adminNotes },
      { new: true, runValidators: true }
    );

    if (!query) {
      return res.status(404).json({ success: false, message: 'Query not found' });
    }

    res.json({ success: true, message: 'Query status updated', data: query });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getQueryByEmail = async (req, res) => {
  try {
    const { email } = req.params;
    const queries = await Query.find({ email, role: 'student' }).sort({ createdAt: -1 });
    res.json({ success: true, count: queries.length, data: queries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};