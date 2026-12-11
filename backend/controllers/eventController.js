const Event = require('../models/Event');
const TicketCategory = require('../models/TicketCategory');
const Registration = require('../models/Registration');

// Helper to create readable unique slug
const createSlug = (title) => {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `${base}-${randomSuffix}`;
};

// GET /api/events/dashboard
const getDashboardStats = async (req, res) => {
  try {
    const orgId = req.org._id;
    const events = await Event.find({ organizationId: orgId }).sort({ date: 1 });
    const eventIds = events.map((e) => e._id);

    const totalEvents = events.length;
    const activeEvents = events.filter((e) => e.status === 'published').length;
    const totalRegistrations = await Registration.countDocuments({
      eventId: { $in: eventIds },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingEvents = events.filter((e) => new Date(e.date) >= today);
    const pastEvents = events.filter((e) => new Date(e.date) < today);

    const recentRegistrations = await Registration.find({
      eventId: { $in: eventIds },
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('eventId', 'title')
      .populate('ticketCategoryId', 'name');

    res.json({
      stats: { totalEvents, activeEvents, totalRegistrations },
      upcomingEvents,
      pastEvents,
      recentRegistrations,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load dashboard stats.' });
  }
};

// POST /api/events
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      date,
      startTime,
      endTime,
      mode,
      venue,
      organizerDetails,
      contactInfo,
    } = req.body;

    if (!title || !description || !date || !startTime || !endTime || !venue) {
      return res.status(400).json({ message: 'Please fill all required fields.' });
    }

    const bannerPath =
      req.files && req.files.banner
        ? `/uploads/${req.files.banner[0].filename}`
        : '';
    const logoPath =
      req.files && req.files.logo
        ? `/uploads/${req.files.logo[0].filename}`
        : '';

    const slug = createSlug(title);

    // Default starter form fields so every event has basic fields ready
    const defaultFormFields = [
      { id: '1', label: 'Full Name', type: 'text', required: true, options: [] },
      { id: '2', label: 'Email', type: 'email', required: true, options: [] },
      { id: '3', label: 'Phone', type: 'phone', required: true, options: [] },
    ];

    const event = await Event.create({
      organizationId: req.org._id,
      title,
      slug,
      description,
      category: category || 'Tech',
      date,
      startTime,
      endTime,
      mode: mode || 'offline',
      venue,
      organizerDetails: organizerDetails || req.org.name,
      contactInfo: contactInfo || req.org.email,
      banner: bannerPath,
      logo: logoPath,
      landingPage: {
        template: 'classic',
        themeColor: '#2563eb',
        fontFamily: 'Arial, sans-serif',
        heading: title,
        description,
        highlights: [],
        sections: [],
      },
      formFields: defaultFormFields,
    });

    res.status(201).json({ event });
  } catch (error) {
    console.error('Create event error:', error.message);
    res.status(500).json({ message: 'Failed to create event.' });
  }
};

// GET /api/events
const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizationId: req.org._id }).sort({
      createdAt: -1,
    });
    res.json({ events });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load events.' });
  }
};

// GET /api/events/:id
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (event.organizationId.toString() !== req.org._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const tickets = await TicketCategory.find({ eventId: event._id });
    res.json({ event, tickets });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch event.' });
  }
};

// PUT /api/events/:id
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }
    if (event.organizationId.toString() !== req.org._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const fields = [
      'title',
      'description',
      'category',
      'date',
      'startTime',
      'endTime',
      'mode',
      'venue',
      'organizerDetails',
      'contactInfo',
      'maxRegistrations',
      'regStartDate',
      'regEndDate',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field];
      }
    });

    if (req.files && req.files.banner) {
      event.banner = `/uploads/${req.files.banner[0].filename}`;
    }
    if (req.files && req.files.logo) {
      event.logo = `/uploads/${req.files.logo[0].filename}`;
    }

    await event.save();
    res.json({ event });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update event.' });
  }
};

// PUT /api/events/:id/landing
const updateLandingPage = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    if (event.organizationId.toString() !== req.org._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    event.landingPage = {
      template: req.body.template || 'classic',
      themeColor: req.body.themeColor || '#2563eb',
      fontFamily: req.body.fontFamily || 'Arial, sans-serif',
      heading: req.body.heading || event.title,
      description: req.body.description || event.description,
      highlights: req.body.highlights || [],
      sections: req.body.sections || [],
    };

    await event.save();
    res.json({ event });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update landing page.' });
  }
};

// PUT /api/events/:id/form
const updateFormFields = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    if (event.organizationId.toString() !== req.org._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    event.formFields = req.body.formFields || [];
    await event.save();
    res.json({ event });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update form fields.' });
  }
};

// PUT /api/events/:id/status
const updatePublishStatus = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    if (event.organizationId.toString() !== req.org._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const { status } = req.body;
    if (!['draft', 'published', 'closed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status.' });
    }

    event.status = status;
    await event.save();
    res.json({ event });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update status.' });
  }
};

// DELETE /api/events/:id
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    if (event.organizationId.toString() !== req.org._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    await TicketCategory.deleteMany({ eventId: event._id });
    await Registration.deleteMany({ eventId: event._id });
    await Event.findByIdAndDelete(event._id);

    res.json({ message: 'Event deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete event.' });
  }
};

module.exports = {
  getDashboardStats,
  createEvent,
  getMyEvents,
  getEventById,
  updateEvent,
  updateLandingPage,
  updateFormFields,
  updatePublishStatus,
  deleteEvent,
};
