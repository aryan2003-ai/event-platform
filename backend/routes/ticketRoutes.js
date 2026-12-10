const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  addTicketCategory,
  deleteTicketCategory,
} = require('../controllers/ticketController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', addTicketCategory);
router.delete('/:ticketId', deleteTicketCategory);

module.exports = router;
