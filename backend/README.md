# Backend (Express + MongoDB)

## Endpoints
All endpoints are mounted under `/api`.

### Upload + OCR
- `POST /api/upload`
  - multipart/form-data with `poster` file field
  - returns `{ success: true, data: { name, date, time, venue, category, confidence, posterUrl } }`

### Events CRUD
- `POST /api/events` (create)
- `GET /api/events` (optional `category`, `date=YYYY-MM-DD`, `search`)
- `GET /api/events/:id`
- `PUT /api/events/:id`
- `DELETE /api/events/:id`

## Run locally
1. Ensure MongoDB is running on `mongodb://localhost:27017`
2. Configure `backend/.env`
3. Install dependencies and start:
```powershell
cd "ieee-event-system\backend"
npm install
npm start
```

