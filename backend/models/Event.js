const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    venue: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Seminar',
        'Workshop',
        'Hackathon',
        'Coding Challenge',
        'Membership Drive',
      ],
    },
    posterUrl: { type: String, required: true },
    extractedText: { type: String },
    confidence: { type: Number, min: 0, max: 100 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);

