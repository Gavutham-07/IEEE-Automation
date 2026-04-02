# IEEE Event Extraction System - Development Progress

## Session 1 - Apr 2, 2026

### Person 1 (Frontend)
- [ ] Project setup (Vite + React)
- [ ] Install dependencies
- [ ] Configure Tailwind
- [ ] Create folder structure
- [ ] Implement Navbar component
- [ ] Implement EventCard component (all 5 category badge colors)
- [ ] Implement SearchBar component (keyword wired to API)
- [ ] Implement FilterPanel component (category + date RANGE inputs)
- [ ] Implement HomePage with API integration
- [ ] Implement UploadPage with drag-drop
- [ ] Implement EventDetailPage (large poster + all fields)
- [ ] Setup routing
- [ ] API service with Axios
- [ ] Mobile responsive layout (test at 375px)
- [ ] Graceful error display for failed/blurry extraction

### Person 2 (Backend)
- [x] Express server setup
- [x] MongoDB connection
- [x] Mongoose Event model (posterUrl field confirmed stored)
- [x] Multer file upload middleware
- [x] Event routes
- [x] Event controllers (CRUD)
- [x] Flask OCR API
- [ ] Tesseract integration (wired via `pytesseract`, but `tesseract.exe` not available on this machine)
- [x] NLP extraction logic (regex + keywords)
- [x] Category classification (all 5: Seminar, Workshop, Hackathon, Coding Challenge, Membership Drive)
- [x] Confidence scoring
- [x] Python virtual environment (Python 3.11 venv + pinned OCR deps installed)
- [x] GET /events supports `date` filter (YYYY-MM-DD)
- [ ] Blurry/low-quality image detection with user-facing error message

### Integration Testing
- [x] Frontend can upload file (multipart field `poster` -> `/api/upload`)
- [x] Backend receives and saves file
- [ ] Python OCR extracts text
- [ ] Extracted data returns to frontend (requires `tesseract.exe`)
- [x] User can edit and save event
- [x] Events display on homepage (GET `/api/events`)
- [x] Keyword search works (event name query)
- [x] Category filter works for all 5 types
- [x] Date filter returns correct subset (single `date`)
- [x] Event detail page shows poster prominently + all fields (backend data shape verified)
- [ ] Blurry image returns graceful error (no crash)
- [ ] Mobile viewport test (375px)

### Non-Functional Targets
- OCR accuracy >90% on clean posters (verify with 3+ sample posters)
- All pages responsive (mobile + desktop)
- Graceful failure for unreadable posters
- Poster files stored with reference link in DB

### Known Issues
- `tesseract.exe` is not available on this machine yet, so OCR text extraction will return empty `rawText` and default/low confidence fields.

### Person 1: Complete all frontend tasks
- Both: Integration testing
`` Next Session Tasks
- Person 2: Add date range filter support + blurry image error handling
