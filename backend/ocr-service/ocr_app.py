import os
import tempfile
import shutil

from flask import Flask, jsonify, request
from flask_cors import CORS

import pytesseract
from extractor import extract_event_data

app = Flask(__name__)

# Allow backend access
CORS(app, resources={r"/ocr/*": {"origins": "http://localhost:5000"}})


# 🔹 STEP 1: Try to configure Tesseract path (Windows safe fallback)
def configure_tesseract():
    possible_paths = [
        r"C:\Program Files\Tesseract-OCR\tesseract.exe",
        r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
    ]

    for path in possible_paths:
        if os.path.exists(path):
            pytesseract.pytesseract.tesseract_cmd = path
            return True

    # If not found via known paths, try system PATH
    if shutil.which("tesseract"):
        return True

    return False


TESSERACT_AVAILABLE = configure_tesseract()


@app.post("/ocr/extract")
def extract_ocr():
    if "file" not in request.files:
        return jsonify({"error": "No file provided", "details": {}}), 400

    file = request.files["file"]
    if not file.filename:
        return jsonify({"error": "Empty filename", "details": {}}), 400

    # Save uploaded file temporarily
    suffix = os.path.splitext(file.filename)[1].lower() or ".img"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        tmp_path = tmp.name
        file.save(tmp_path)

    try:
        # 🔹 STEP 2: If Tesseract not available → return safe fallback
        if not TESSERACT_AVAILABLE:
            print("⚠️ Tesseract not found. Returning fallback response.")
            return jsonify({
                "name": "",
                "date": "",
                "time": "",
                "venue": "",
                "category": "Seminar",
                "confidence": 0,
                "rawText": "",
            }), 200

        # 🔹 STEP 3: Run extraction
        extracted = extract_event_data(tmp_path)

        return jsonify(extracted), 200

    except Exception as e:
        print("❌ OCR ERROR:", str(e))

        # 🔹 Always return contract-safe response
        return jsonify({
            "name": "",
            "date": "",
            "time": "",
            "venue": "",
            "category": "Seminar",
            "confidence": 0,
            "rawText": "",
        }), 200

    finally:
        try:
            os.remove(tmp_path)
        except OSError:
            pass


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001)