const path = require('path');
const multer = require('multer');

const uploadDir = path.join(__dirname, '..', 'uploads');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeOriginal = path
      .basename(file.originalname, ext)
      .replace(/\s+/g, '-');
    cb(null, `${Date.now()}-${safeOriginal}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const allowed = ['.jpg', '.jpeg', '.png', '.pdf'];
  if (!allowed.includes(ext)) {
    return cb(new Error('Unsupported file type. Use JPG, PNG, or PDF.'), false);
  }
  cb(null, true);
};

const limits = { fileSize: 10 * 1024 * 1024 }; // 10MB

const upload = multer({ storage, fileFilter, limits });

module.exports = upload;

