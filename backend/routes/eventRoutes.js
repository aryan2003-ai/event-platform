const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  createEvent,
  getMyEvents,
  getEventById,
  updateEvent,
  updateLandingPage,
  updateFormFields,
  updatePublishStatus,
  deleteEvent,
} = require('../controllers/eventController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect);

router.get('/dashboard', getDashboardStats);
router.get('/', getMyEvents);
router.post(
  '/',
  upload.fields([
    { name: 'banner', maxCount: 1 },
    { name: 'logo', maxCount: 1 },
  ]),
  createEvent
);
router.get('/:id', getEventById);
router.put(
  '/:id',
  upload.fields([
    { name: 'banner', maxCount: 1 },
    { name: 'logo', maxCount: 1 },
  ]),
  updateEvent
);
router.put('/:id/landing', updateLandingPage);
router.put('/:id/form', updateFormFields);
router.put('/:id/status', updatePublishStatus);
router.delete('/:id', deleteEvent);

module.exports = router;
