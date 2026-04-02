import os
import re
from datetime import datetime

import pytesseract
from PIL import Image
from pdf2image import convert_from_path


MONTHS = {
    "jan": 1,
    "january": 1,
    "feb": 2,
    "february": 2,
    "mar": 3,
    "march": 3,
    "apr": 4,
    "april": 4,
    "may": 5,
    "jun": 6,
    "june": 6,
    "jul": 7,
    "july": 7,
    "aug": 8,
    "august": 8,
    "sep": 9,
    "sept": 9,
    "september": 9,
    "oct": 10,
    "october": 10,
    "nov": 11,
    "november": 11,
    "dec": 12,
    "december": 12,
}


def _normalize_text(text: str) -> str:
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[ \t]+", " ", text)
    # Keep newlines for better line-based extraction.
    return text.strip()


def _extract_event_name(raw_text: str) -> str:
    lines = [ln.strip() for ln in raw_text.split("\n")]
    candidates = [ln for ln in lines if ln]
    if not candidates:
        return ""

    # Heuristic: choose the line with the highest ratio of uppercase letters.
    best = ""
    best_score = -1.0
    for ln in candidates[:15]:  # posters usually have title near the top
        letters = [c for c in ln if c.isalpha()]
        if not letters:
            continue
        uppercase = [c for c in letters if c.isupper()]
        score = len(uppercase) / len(letters)
        if score > best_score:
            best_score = score
            best = ln

    fallback = candidates[0]
    # If the best uppercase-ratio isn't strong, use first line.
    return best if best_score >= 0.45 else fallback


def _month_str_to_int(month_str: str) -> int | None:
    key = month_str.strip().lower()
    if key in MONTHS:
        return MONTHS[key]
    # Allow abbreviations with trailing period.
    key = key.rstrip(".")
    return MONTHS.get(key)


def _extract_date_iso(raw_text: str) -> str:
    text = raw_text

    # 1) DD/MM/YYYY or DD-MM-YYYY (day first)
    m = re.search(r"\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\b", text)
    if m:
        day = int(m.group(1))
        month = int(m.group(2))
        year = int(m.group(3))
        try:
            return datetime(year, month, day).date().isoformat()
        except ValueError:
            pass

    # 2) DD Month YYYY (15 April 2024)
    m = re.search(
        r"\b(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)\s+(\d{4})\b",
        text,
        flags=re.IGNORECASE,
    )
    if m:
        day = int(m.group(1))
        month = _month_str_to_int(m.group(2))
        year = int(m.group(3))
        if month:
            try:
                return datetime(year, month, day).date().isoformat()
            except ValueError:
                pass

    # 3) Month DD, YYYY (April 15, 2024)
    m = re.search(
        r"\b([A-Za-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?\,?\s+(\d{4})\b",
        text,
        flags=re.IGNORECASE,
    )
    if m:
        month = _month_str_to_int(m.group(1))
        day = int(m.group(2))
        year = int(m.group(3))
        if month:
            try:
                return datetime(year, month, day).date().isoformat()
            except ValueError:
                pass

    return ""


def _format_time_12h(hour: int, minute: int | None, ampm: str) -> str:
    ampm = ampm.upper()
    if minute is None:
        minute = 0
    return f"{hour}:{minute:02d} {ampm}"


def _extract_time(raw_text: str) -> str:
    text = raw_text

    # HH:MM AM/PM
    m = re.search(
        r"\b(\d{1,2}):(\d{2})\s*([AaPp][Mm])\b",
        text,
    )
    if m:
        hour = int(m.group(1))
        minute = int(m.group(2))
        ampm = m.group(3)
        # Keep as 12-hour string (do not convert if poster is already 12h).
        return _format_time_12h(hour, minute, ampm)

    # HH AM/PM (no minutes)
    m = re.search(r"\b(\d{1,2})\s*([AaPp][Mm])\b", text)
    if m:
        hour = int(m.group(1))
        ampm = m.group(2)
        return _format_time_12h(hour, 0, ampm)

    return ""


def _extract_venue(raw_text: str) -> str:
    lines = [ln.strip() for ln in raw_text.split("\n") if ln.strip()]
    label_keywords = ["venue", "location", "where", "at"]

    # 1) Look for labeled fields: "Venue:", "Location:", "Where:", "At:"
    for ln in lines:
        lower = ln.lower()
        for kw in label_keywords:
            if lower.startswith(kw + ":") or lower.startswith(kw + "-"):
                parts = re.split(rf"{kw}\s*[:\-]\s*", ln, flags=re.IGNORECASE)
                if len(parts) > 1 and parts[1].strip():
                    return parts[1].strip()[:120]
        # Also handle "Venue - Main Auditorium"
        m = re.search(rf"\b({kw})\s*[:\-]\s*(.+)$", ln, flags=re.IGNORECASE)
        if m:
            val = m.group(2).strip()
            if val:
                return val[:120]

    # 2) Fallback: search for lines containing venue-like words.
    venue_words = [
        "Hall",
        "Auditorium",
        "Room",
        "Block",
        "Lab",
        "Ground",
        "Floor",
        "Building",
    ]
    for ln in lines:
        for vw in venue_words:
            if vw.lower() in ln.lower():
                return ln[:120]

    return ""


def _classify_category(raw_text: str) -> tuple[str, bool]:
    text = raw_text.lower()

    categories = [
        ("Hackathon", ["hack", "hackathon", "coding marathon", "code sprint"]),
        ("Workshop", ["workshop", "hands-on", "training", "practical session"]),
        ("Seminar", ["seminar", "talk", "lecture", "session", "presentation"]),
        ("Coding Challenge", ["coding", "competitive", "programming contest", "code challenge"]),
        ("Membership Drive", ["membership", "recruitment", "join us", "register", "enroll"]),
    ]

    for cat, keywords in categories:
        for kw in keywords:
            if kw in text:
                return cat, True

    return "Seminar", False


def _compute_confidence(name: str, date: str, time: str, venue: str, category: str, category_matched: bool) -> int:
    extracted = 0
    if name:
        extracted += 1
    if date:
        extracted += 1
    if time:
        extracted += 1
    if venue:
        extracted += 1
    if category_matched:
        extracted += 1

    confidence = (extracted / 5) * 100
    if category_matched is False and category == "Seminar":
        confidence -= 10

    confidence = max(0, min(100, confidence))
    return int(round(confidence))


def _ocr_images(images: list[Image.Image]) -> str:
    texts = []
    for img in images:
        # Improve OCR reliability.
        img = img.convert("L")
        try:
            texts.append(pytesseract.image_to_string(img))
        except Exception:
            # If Tesseract isn't available/configured, don't crash the whole service.
            # Return empty OCR text so downstream extraction can still respond with defaults.
            return ""
    return _normalize_text("\n".join(texts))


def extract_event_data(image_path: str) -> dict:
    ext = os.path.splitext(image_path)[1].lower()
    raw_text = ""

    if ext == ".pdf":
        pages = convert_from_path(image_path, dpi=300)
        raw_text = _ocr_images(pages)
    else:
        img = Image.open(image_path)
        raw_text = _ocr_images([img])

    # NLP extraction
    name = _extract_event_name(raw_text)
    date_iso = _extract_date_iso(raw_text)
    time_str = _extract_time(raw_text)
    venue = _extract_venue(raw_text)
    category, matched = _classify_category(raw_text)

    confidence = _compute_confidence(
        name=name,
        date=date_iso,
        time=time_str,
        venue=venue,
        category=category,
        category_matched=matched,
    )

    return {
        "name": name,
        "date": date_iso,
        "time": time_str,
        "venue": venue,
        "category": category,
        "confidence": confidence,
        "rawText": raw_text,
    }

