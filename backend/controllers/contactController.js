const Contact = require('../models/Contact');

exports.getAllContacts = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = {};
    if (category) filter.serviceCategory = category;

    const contacts = await Contact.find(filter).sort({ serviceCategory: 1, name: 1 });
    res.json({ success: true, count: contacts.length, data: contacts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createContact = async (req, res) => {
  try {
    const { name, department, phone, email, serviceCategory } = req.body;
    if (!name || !department || !phone || !serviceCategory) {
      return res.status(400).json({ success: false, message: 'Name, department, phone, and service category are required' });
    }

    const contact = await Contact.create({ name, department, phone, email, serviceCategory });
    res.status(201).json({ success: true, message: 'Contact created successfully', data: contact });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateContact = async (req, res) => {
  try {
    const contact = await Contact.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });

    if (!contact) {
      return res.status(404).json({ success: false, message: 'Contact not found' });
    }

    res.json({ success: true, message: 'Contact updated successfully', data: contact });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Contact not found' });
    }
    res.json({ success: true, message: 'Contact deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};