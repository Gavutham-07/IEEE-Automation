import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
// Match backend CORS allowlist (`http://localhost:5173`) by default.
const PORT = Number(process.env.PORT) || 5173;

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Ensure data directory exists
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

const EVENTS_FILE = path.join(dataDir, 'events.json');
if (!fs.existsSync(EVENTS_FILE)) {
  fs.writeFileSync(EVENTS_FILE, JSON.stringify([]));
}

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

// Multer Config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});
const upload = multer({ storage });

// Gemini AI Setup
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

// API Routes
app.post('/api/upload', upload.single('poster'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    const posterPath = req.file.path;
    const posterUrl = `/uploads/${req.file.filename}`;

    // Use Gemini to extract data
    const model = 'gemini-3-flash-preview';
    const prompt = `Extract event information from this poster image. 
    Return the data in JSON format with the following fields:
    - name: Event name
    - date: Date in YYYY-MM-DD format
    - time: Time (e.g., 10:00 AM)
    - venue: Location/Venue
    - category: One of ['Seminar', 'Workshop', 'Hackathon', 'Coding Challenge', 'Membership Drive']
    - confidence: A number from 0 to 100 representing extraction confidence
    - extractedText: The raw text extracted from the poster
    
    If any field is not found, provide a best guess or empty string.`;

    const imageBuffer = fs.readFileSync(posterPath);
    const imagePart = {
      inlineData: {
        data: imageBuffer.toString('base64'),
        mimeType: req.file.mimetype,
      },
    };

    const response = await genAI.models.generateContent({
      model,
      contents: [{ parts: [{ text: prompt }, imagePart] }],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            date: { type: Type.STRING },
            time: { type: Type.STRING },
            venue: { type: Type.STRING },
            category: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            extractedText: { type: Type.STRING },
          },
          required: ['name', 'date', 'time', 'venue', 'category', 'confidence'],
        },
      },
    });

    const extractedData = JSON.parse(response.text || '{}');

    res.json({
      success: true,
      data: {
        ...extractedData,
        posterUrl,
      },
    });
  } catch (error: any) {
    console.error('Extraction error:', error);
    res.status(500).json({ success: false, error: 'Failed to extract data from poster' });
  }
});

app.get('/api/events', (req, res) => {
  try {
    const data = fs.readFileSync(EVENTS_FILE, 'utf-8');
    let events = JSON.parse(data);

    const { search, category, date } = req.query;

    if (search) {
      const searchStr = (search as string).toLowerCase();
      events = events.filter((e: any) => 
        e.name.toLowerCase().includes(searchStr) || 
        e.venue.toLowerCase().includes(searchStr)
      );
    }

    if (category) {
      events = events.filter((e: any) => e.category === category);
    }

    if (date) {
      events = events.filter((e: any) => e.date === date);
    }

    res.json({ success: true, data: events });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch events' });
  }
});

app.post('/api/events', (req, res) => {
  try {
    const data = fs.readFileSync(EVENTS_FILE, 'utf-8');
    const events = JSON.parse(data);
    
    const newEvent = {
      ...req.body,
      _id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    
    events.push(newEvent);
    fs.writeFileSync(EVENTS_FILE, JSON.stringify(events, null, 2));
    
    res.json({ success: true, data: newEvent, message: 'Event created' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to save event' });
  }
});

app.get('/api/events/:id', (req, res) => {
  try {
    const data = fs.readFileSync(EVENTS_FILE, 'utf-8');
    const events = JSON.parse(data);
    const event = events.find((e: any) => e._id === req.params.id);
    
    if (!event) {
      return res.status(404).json({ success: false, error: 'Event not found' });
    }
    
    res.json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch event' });
  }
});

app.delete('/api/events/:id', (req, res) => {
  try {
    const data = fs.readFileSync(EVENTS_FILE, 'utf-8');
    let events = JSON.parse(data);
    const initialLength = events.length;
    events = events.filter((e: any) => e._id !== req.params.id);
    
    if (events.length === initialLength) {
      return res.status(404).json({ success: false, error: 'Event not found' });
    }
    
    fs.writeFileSync(EVENTS_FILE, JSON.stringify(events, null, 2));
    res.json({ success: true, message: 'Event deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete event' });
  }
});

// Vite Middleware for Frontend
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
