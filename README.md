# IEEE Event Extraction System

## What it does
This is a web-based event extraction MVP:
1. User uploads an event poster (`JPG/PNG/PDF`)
2. Backend stores the file in `backend/uploads/`
3. Backend calls the Python OCR microservice
4. OCR extracts `name/date/time/venue/category/confidence`
5. Frontend lets the user confirm and saves the event to MongoDB

## Ports
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- Python OCR service: `http://localhost:5001`
- MongoDB: `mongodb://localhost:27017`

## Prerequisites
- Node.js (20.x LTS)
- MongoDB (local or Atlas). Default in `backend/.env` is local.
- Python 3.11.x
- Tesseract OCR installed (recommended). If `tesseract` is missing, the OCR service will return empty extraction fields instead of crashing.

### Windows: Tesseract install
```powershell
winget install -e --id "Tesseract.Tesseract.Stable"
```

## Setup (one-time)

### 1) MongoDB
Start MongoDB locally.

### 2) Backend (Express + MongoDB)
```powershell
cd "ieee-event-system\backend"
npm install
npm start
```

This reads configuration from `backend/.env`.

### 3) Python OCR service (Flask)
```powershell
cd "ieee-event-system\backend\ocr-service"
py -3.11 -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe ocr_app.py
```

OCR endpoint:
- `POST http://localhost:5001/ocr/extract`

### 4) Frontend (React)
```powershell
cd "ieee-event-system\frontend"
npm install
npm run dev
```

The frontend should call Person 2’s backend using:
- `frontend/.env` -> `VITE_API_URL=http://localhost:5000`

## Environment files
- `backend/.env`
  - `PORT=5000`
  - `MONGO_URI=mongodb://localhost:27017/ieee-events`
  - `OCR_SERVICE_URL=http://localhost:5001`
- `frontend/.env`
  - `VITE_API_URL=http://localhost:5000`

## API contract (Backend)
Base: `http://localhost:5000/api`

- `POST /upload` (multipart `poster`)
- `POST /events` (JSON: `name,date,time,venue,category,posterUrl`)
- `GET /events` (optional query: `category`, `date` (YYYY-MM-DD), `search`)
- `GET /events/:id`
- `PUT /events/:id`
- `DELETE /events/:id`

All responses follow:
- Success: `{ "success": true, "data": ... }`
- Error: `{ "success": false, "error": "...", "details": {...} }`

## Quick smoke test
1. Start MongoDB, backend, and OCR service (see above)
2. Upload a poster (replace the path with any `.png/.jpg/.pdf` on your machine):
```powershell
curl.exe -s -X POST "http://localhost:5000/api/upload" -F "poster=@C:\path\to\your\poster.png"
```

You should get:
- `success: true`
- `data.posterUrl` pointing to `http://localhost:5000/uploads/...`

## Notes for GitHub pushing
- Commit source code + `package.json` + `package-lock.json` + `.env.example`
- Do not commit secrets (keep API keys out of the repo).

## Frontend-backend integration note
- The React UI calls Person 2’s backend at `http://localhost:5000` via `VITE_API_URL`.
- Backend CORS is configured for `http://localhost:5173`, so the frontend dev server must run on `5173`.

