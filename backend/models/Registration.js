const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    ticketCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TicketCategory',
      required: true,
    },
    registrationId: {
      type: String,
      required: true,
      unique: true,
    },
    participantName: {
      type: String,
      default: '',
    },
    participantEmail: {
      type: String,
      default: '',
    },
    participantPhone: {
      type: String,
      default: '',
    },
    responses: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Registration', registrationSchema);
