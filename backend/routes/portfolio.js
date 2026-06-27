const express = require('express');
const multer  = require('multer');
const { parseCSV }      = require('../utils/csvParser');
const { buildPortfolio } = require('../services/portfolioService');

const router = express.Router();

// In-memory store (MVP — no DB required)
let currentPortfolio = null;
let currentTransactions = [];

// Multer: accept only CSV, max 5 MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are accepted'));
    }
  },
});

// ── POST /api/portfolio/upload ────────────────────────────────────────────
router.post('/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const transactions = parseCSV(req.file.buffer);
    if (transactions.length === 0) {
      return res.status(400).json({ error: 'CSV is empty or has no valid rows' });
    }

    // Sort chronologically
    transactions.sort((a, b) => new Date(a.date) - new Date(b.date));

    currentTransactions = transactions;
    currentPortfolio    = buildPortfolio(transactions);

    res.json({
      message: `Processed ${transactions.length} transactions`,
      portfolio: currentPortfolio,
    });
  } catch (err) {
    res.status(422).json({ error: err.message });
  }
});

// ── GET /api/portfolio/summary ────────────────────────────────────────────
router.get('/summary', (req, res) => {
  if (!currentPortfolio) {
    return res.status(404).json({ error: 'No portfolio loaded. Upload a CSV first.' });
  }
  res.json(currentPortfolio);
});

// ── GET /api/portfolio/transactions ──────────────────────────────────────
router.get('/transactions', (req, res) => {
  res.json(currentTransactions);
});

// ── DELETE /api/portfolio/reset ───────────────────────────────────────────
router.delete('/reset', (req, res) => {
  currentPortfolio    = null;
  currentTransactions = [];
  res.json({ message: 'Portfolio cleared' });
});

module.exports = router;
