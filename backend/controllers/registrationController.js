const Event = require('../models/Event');
const Registration = require('../models/Registration');

// GET /api/events/:id/registrations
const getEventRegistrations = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    if (event.organizationId.toString() !== req.org._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const registrations = await Registration.find({ eventId: event._id })
      .sort({ createdAt: -1 })
      .populate('ticketCategoryId', 'name');

    res.json({ registrations });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch registrations.' });
  }
};

module.exports = { getEventRegistrations };
