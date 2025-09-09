const express = require('express');
const multer = require('multer');
const { processScan } = require('../controllers/ocrController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// Apply auth middleware to all routes
router.use(authMiddleware);

// OCR scan route
router.post('/scan', upload.single('receipt'), processScan);

module.exports = router;