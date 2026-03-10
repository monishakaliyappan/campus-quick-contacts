const express = require('express');
const router = express.Router();

const CATEGORIES = [
  { id: 1, category_name: 'Emergency Contacts', description: 'Urgent help and emergency services', icon: '🚨' },
  { id: 2, category_name: 'Campus Services', description: 'General campus administrative services', icon: '🏛️' },
  { id: 3, category_name: 'Cleanliness Services', description: 'Housekeeping and sanitation', icon: '🧹' },
  { id: 4, category_name: 'Electrical Services', description: 'Power and electrical maintenance', icon: '⚡' },
  { id: 5, category_name: 'Bus Services', description: 'Campus transportation and bus routes', icon: '🚌' },
  { id: 6, category_name: 'WiFi Services', description: 'Internet and network support', icon: '📶' }
];

router.get('/', (req, res) => {
  res.json({ success: true, data: CATEGORIES });
});

module.exports = router;