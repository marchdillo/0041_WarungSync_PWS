const express = require('express');
const router = express.Router();
const { getSummary, ask } = require('../controllers/chatbotController');

router.get('/summary', getSummary);
router.post('/ask', ask);

module.exports = router;
