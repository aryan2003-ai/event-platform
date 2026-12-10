const Event = require('../models/Event');
const TicketCategory = require('../models/TicketCategory');

// POST /api/events/:id/tickets
const addTicketCategory = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    if (event.organizationId.toString() !== req.org._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const { name, quantity } = req.body;
    if (!name || !quantity || quantity < 1) {
      return res
        .status(400)
        .json({ message: 'Ticket name and valid quantity are required.' });
    }

    const ticket = await TicketCategory.create({
      eventId: event._id,
      name,
      quantity: Number(quantity),
    });

    res.status(201).json({ ticket });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add ticket category.' });
  }
};

// DELETE /api/events/:id/tickets/:ticketId
const deleteTicketCategory = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    if (event.organizationId.toString() !== req.org._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    await TicketCategory.findOneAndDelete({
      _id: req.params.ticketId,
      eventId: event._id,
    });

    res.json({ message: 'Ticket category deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete ticket.' });
  }
};

module.exports = { addTicketCategory, deleteTicketCategory };
