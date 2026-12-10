const express = require('express');
const router = express.Router({ mergeParams: true });
const { getEventRegistrations } = require('../controllers/registrationController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getEventRegistrations);

module.exports = router;
