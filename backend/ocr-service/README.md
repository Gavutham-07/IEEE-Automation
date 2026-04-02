# Python OCR Service (Flask)

This microservice exposes:
- `POST /ocr/extract` (multipart/form-data with `file`)

It OCRs an image/PDF using `pytesseract` + `Tesseract`, then extracts event fields with regex + keyword matching.

## Run locally
1. Install Python 3.11.x
2. Install system dependency: `tesseract.exe` (must be available on PATH)
3. Create and install the venv:
```powershell
cd "ieee-event-system\backend\ocr-service"
py -3.11 -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```
4. Start:
```powershell
.\venv\Scripts\python.exe ocr_app.py
```

## Endpoint
`POST http://localhost:5001/ocr/extract`
with form-data field:
- `file`: the poster image (jpg/png) or pdf

