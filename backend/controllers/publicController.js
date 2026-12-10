const Event = require('../models/Event');
const TicketCategory = require('../models/TicketCategory');
const Registration = require('../models/Registration');
const sendEmail = require('../utils/sendEmail');

// GET /api/public/events/:slug
const getPublicEventBySlug = async (req, res) => {
  try {
    const event = await Event.findOne({ slug: req.params.slug });
    if (!event || event.status === 'draft') {
      return res
        .status(404)
        .json({ message: 'Event not found or not published yet.' });
    }

    const tickets = await TicketCategory.find({ eventId: event._id });
    const totalRegistered = await Registration.countDocuments({
      eventId: event._id,
    });

    res.json({ event, tickets, totalRegistered });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load public event.' });
  }
};

// POST /api/public/events/:slug/register
const registerParticipant = async (req, res) => {
  try {
    const event = await Event.findOne({ slug: req.params.slug });
    if (!event || event.status !== 'published') {
      return res
        .status(400)
        .json({ message: 'Registrations are closed for this event.' });
    }

    // Check registration dates
    const now = new Date();
    if (event.regStartDate && new Date(event.regStartDate) > now) {
      return res
        .status(400)
        .json({ message: 'Registrations have not started yet.' });
    }
    if (event.regEndDate) {
      const end = new Date(event.regEndDate);
      end.setHours(23, 59, 59, 999);
      if (end < now) {
        return res
          .status(400)
          .json({ message: 'Registration deadline has passed.' });
      }
    }

    // Check overall event capacity
    const totalRegistered = await Registration.countDocuments({
      eventId: event._id,
    });
    if (totalRegistered >= event.maxRegistrations) {
      return res.status(400).json({ message: 'Event is sold out.' });
    }

    const { ticketCategoryId, responses } = req.body;
    if (!ticketCategoryId || !responses) {
      return res
        .status(400)
        .json({ message: 'Ticket category and form responses are required.' });
    }

    // Check ticket category capacity
    const ticket = await TicketCategory.findOne({
      _id: ticketCategoryId,
      eventId: event._id,
    });
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket category not found.' });
    }
    if (ticket.bookedCount >= ticket.quantity) {
      return res
        .status(400)
        .json({ message: 'Selected ticket category is sold out.' });
    }

    // Server-side validation of dynamic form fields
    for (const field of event.formFields || []) {
      const val = responses[field.label];
      if (field.required) {
        if (
          val === undefined ||
          val === '' ||
          (Array.isArray(val) && val.length === 0)
        ) {
          return res.status(400).json({ message: `${field.label} is required.` });
        }
      }
      if (val && field.type === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(val)) {
          return res
            .status(400)
            .json({ message: `Invalid email format for ${field.label}.` });
        }
      }
      if (val && field.type === 'phone') {
        const phoneRegex = /^[0-9+\-\s]{7,15}$/;
        if (!phoneRegex.test(val)) {
          return res
            .status(400)
            .json({ message: `Invalid phone format for ${field.label}.` });
        }
      }
    }

    // Extract common participant info for quick search/display
    let participantName = '';
    let participantEmail = '';
    let participantPhone = '';

    for (const [key, val] of Object.entries(responses)) {
      const lower = key.toLowerCase();
      if (!participantName && lower.includes('name')) {
        participantName = String(val);
      } else if (!participantEmail && lower.includes('email')) {
        participantEmail = String(val);
      } else if (
        !participantPhone &&
        (lower.includes('phone') || lower.includes('mobile'))
      ) {
        participantPhone = String(val);
      }
    }

    const registrationId =
      'REG-' + Math.floor(100000 + Math.random() * 900000);

    const registration = await Registration.create({
      eventId: event._id,
      ticketCategoryId: ticket._id,
      registrationId,
      participantName,
      participantEmail,
      participantPhone,
      responses,
    });

    // Increment bookedCount
    ticket.bookedCount += 1;
    await ticket.save();

    // Send confirmation email if participant email is present
    if (participantEmail) {
      await sendEmail({
        to: participantEmail,
        subject: `Registration Confirmed: ${event.title}`,
        text: `Hi ${participantName || 'Participant'}, your registration for ${
          event.title
        } is confirmed! Registration ID: ${registrationId}, Ticket: ${
          ticket.name
        }.`,
        html: `<h3>Registration Confirmed!</h3>
               <p>Hi ${participantName || 'Participant'},</p>
               <p>You are registered for <strong>${event.title}</strong>.</p>
               <p><strong>Registration ID:</strong> ${registrationId}</p>
               <p><strong>Ticket Category:</strong> ${ticket.name} (Free)</p>
               <p><strong>Date:</strong> ${new Date(
                 event.date
               ).toLocaleDateString()} (${event.startTime} - ${
          event.endTime
        })</p>`,
      });
    }

    res.status(201).json({ registration });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
};

module.exports = { getPublicEventBySlug, registerParticipant };
