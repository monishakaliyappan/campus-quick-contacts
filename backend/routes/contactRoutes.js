const express = require('express');
const router = express.Router();
const { getAllContacts, createContact, updateContact, deleteContact } = require('../controllers/contactController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getAllContacts);
router.post('/', protect, adminOnly, createContact);
router.put('/:id', protect, adminOnly, updateContact);
router.delete('/:id', protect, adminOnly, deleteContact);

module.exports = router;