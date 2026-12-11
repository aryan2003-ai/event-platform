const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      default: 'Tech',
    },
    date: {
      type: Date,
      required: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    mode: {
      type: String,
      enum: ['online', 'offline'],
      default: 'offline',
    },
    venue: {
      type: String,
      required: true,
    },
    organizerDetails: {
      type: String,
      required: true,
    },
    contactInfo: {
      type: String,
      required: true,
    },
    banner: {
      type: String,
      default: '',
    },
    logo: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'closed'],
      default: 'draft',
    },
    maxRegistrations: {
      type: Number,
      default: 100,
    },
    regStartDate: {
      type: Date,
      default: null,
    },
    regEndDate: {
      type: Date,
      default: null,
    },
    landingPage: {
      template: { type: String, default: 'classic' },
      themeColor: { type: String, default: '#2563eb' },
      fontFamily: { type: String, default: 'Arial, sans-serif' },
      heading: { type: String, default: '' },
      description: { type: String, default: '' },
      highlights: { type: [String], default: [] },
      sections: [
        {
          id: String,
          title: String,
          content: String,
        },
      ],
    },
    formFields: [
      {
        id: String,
        label: String,
        type: { type: String, default: 'text' },
        required: Boolean,
        options: [String],
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
