const express = require('express');
const router = express.Router();
const {
  getPublicEventBySlug,
  registerParticipant,
} = require('../controllers/publicController');

router.get('/events/:slug', getPublicEventBySlug);
router.post('/events/:slug/register', registerParticipant);

module.exports = router;
