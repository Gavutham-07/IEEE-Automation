const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');

const Event = require('../models/Event');

const { OCR_SERVICE_URL } = process.env;

function toErrorResponse(message, details = {}) {
  return {
    success: false,
    error: message,
    details,
  };
}

function parseDateRange(dayString) {
  // dayString expected: YYYY-MM-DD
  const start = new Date(`${dayString}T00:00:00.000Z`);
  const end = new Date(`${dayString}T23:59:59.999Z`);
  return { start, end };
}

async function uploadController(req, res) {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json(toErrorResponse('No poster file provided', {}));
    }

    if (!OCR_SERVICE_URL) {
      return res.status(500).json(
        toErrorResponse('OCR_SERVICE_URL is not configured', {
          OCR_SERVICE_URL,
        })
      );
    }

    const filePath = req.file.path;
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath), req.file.originalname);

    // Call Python OCR service.
    const ocrResp = await axios.post(
      `${OCR_SERVICE_URL}/ocr/extract`,
      form,
      {
        headers: form.getHeaders(),
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      }
    );

    const extracted = ocrResp.data || {};

    const posterUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

    // Only return fields specified by the API contract.
    const data = {
      name: extracted.name || '',
      date: extracted.date || '',
      time: extracted.time || '',
      venue: extracted.venue || '',
      category: extracted.category || 'Seminar',
      confidence:
        typeof extracted.confidence === 'number' ? extracted.confidence : 0,
      posterUrl,
    };

    // Optionally persist raw extracted text later on createEvent.
    // For now, the backend contract doesn't include it in /api/upload response.

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    const statusCode = err.response?.status || 500;
    return res.status(statusCode).json(
      toErrorResponse('Failed to extract poster data', {
        ...(err.response?.data ? { ocrService: err.response.data } : {}),
        message: err.message,
      })
    );
  }
}

async function createEvent(req, res) {
  try {
    const { name, date, time, venue, category, posterUrl } = req.body || {};
    const extractedText = req.body.extractedText;
    const confidence = req.body.confidence;

    const event = await Event.create({
      name,
      date,
      time,
      venue,
      category,
      posterUrl,
      extractedText,
      confidence,
    });

    return res.status(201).json({
      success: true,
      data: event,
      message: 'Event created',
    });
  } catch (err) {
    return res
      .status(400)
      .json(
        toErrorResponse('Failed to create event', {
          message: err.message,
        })
      );
  }
}

async function getAllEvents(req, res) {
  try {
    const { category, date, search } = req.query || {};

    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (date) {
      const { start, end } = parseDateRange(date);
      filter.date = { $gte: start, $lte: end };
    }

    if (search) {
      const rx = new RegExp(String(search), 'i');
      filter.$or = [{ name: { $regex: rx } }, { venue: { $regex: rx } }];
    }

    const events = await Event.find(filter).sort({ date: 1, createdAt: -1 });

    return res.status(200).json({ success: true, data: events });
  } catch (err) {
    return res.status(500).json(
      toErrorResponse('Failed to fetch events', { message: err.message })
    );
  }
}

async function getEventById(req, res) {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);
    if (!event) {
      return res
        .status(404)
        .json(toErrorResponse('Event not found', { id }));
    }
    return res.status(200).json({ success: true, data: event });
  } catch (err) {
    return res.status(400).json(
      toErrorResponse('Failed to fetch event', { message: err.message })
    );
  }
}

function pickAllowedFields(body) {
  const allowed = [
    'name',
    'date',
    'time',
    'venue',
    'category',
    'posterUrl',
    'extractedText',
    'confidence',
  ];
  const out = {};
  for (const key of allowed) {
    if (body[key] !== undefined) out[key] = body[key];
  }
  return out;
}

async function updateEvent(req, res) {
  try {
    const { id } = req.params;
    const updates = pickAllowedFields(req.body || {});

    const updated = await Event.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res
        .status(404)
        .json(toErrorResponse('Event not found', { id }));
    }

    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return res.status(400).json(
      toErrorResponse('Failed to update event', { message: err.message })
    );
  }
}

async function deleteEvent(req, res) {
  try {
    const { id } = req.params;
    const deleted = await Event.findByIdAndDelete(id);
    if (!deleted) {
      return res
        .status(404)
        .json(toErrorResponse('Event not found', { id }));
    }

    return res.status(200).json({ success: true, message: 'Event deleted' });
  } catch (err) {
    return res.status(400).json(
      toErrorResponse('Failed to delete event', { message: err.message })
    );
  }
}

module.exports = {
  uploadController,
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};

