const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const natural = require('natural');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_DIR || 'uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `resume-${req.user.id}-${uniqueSuffix}.pdf`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

// Upload resume
router.post('/upload-resume', authenticateToken, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const userId = req.user.id;
    const filePath = req.file.path;

    // Extract text from PDF
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(dataBuffer);
    const resumeText = pdfData.text;

    // Extract keywords using NLP
    const keywords = extractKeywords(resumeText);

    // Update user record with resume path and keywords
    await pool.query(
      'UPDATE users SET resume_path = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [filePath, userId]
    );

    res.json({
      message: 'Resume uploaded successfully',
      keywords,
      textLength: resumeText.length
    });
  } catch (error) {
    console.error('Upload resume error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user stats and streak
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get job statistics
    const jobStats = await pool.query(
      `SELECT 
        status,
        COUNT(*) as count
       FROM jobs 
       WHERE user_id = $1 
       GROUP BY status`,
      [userId]
    );

    // Get current streak
    const streakResult = await pool.query(
      `SELECT applications_count 
       FROM user_streaks 
       WHERE user_id = $1 AND date = CURRENT_DATE`,
      [userId]
    );

    // Get total applications this week
    const weekStats = await pool.query(
      `SELECT COUNT(*) as total_applications
       FROM jobs 
       WHERE user_id = $1 AND created_at >= CURRENT_DATE - INTERVAL '7 days'`,
      [userId]
    );

    // Get progress percentage (jobs in offer stage / total jobs)
    const progressResult = await pool.query(
      `SELECT 
        (SELECT COUNT(*) FROM jobs WHERE user_id = $1 AND status = 'offer') as offers,
        (SELECT COUNT(*) FROM jobs WHERE user_id = $1) as total`,
      [userId]
    );

    const stats = {
      jobCounts: jobStats.rows.reduce((acc, row) => {
        acc[row.status] = parseInt(row.count);
        return acc;
      }, {}),
      todayApplications: streakResult.rows[0]?.applications_count || 0,
      weekApplications: parseInt(weekStats.rows[0]?.total_applications || 0),
      progressPercentage: progressResult.rows[0]?.total > 0 
        ? Math.round((progressResult.rows[0].offers / progressResult.rows[0].total) * 100)
        : 0
    };

    res.json({ stats });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// AI Insights - Compare resume with job description
router.post('/ai-insights', authenticateToken, async (req, res) => {
  try {
    const { jobDescription } = req.body;
    const userId = req.user.id;

    if (!jobDescription) {
      return res.status(400).json({ message: 'Job description is required' });
    }

    // Get user's resume
    const userResult = await pool.query(
      'SELECT resume_path FROM users WHERE id = $1',
      [userId]
    );

    if (!userResult.rows[0]?.resume_path) {
      return res.status(400).json({ message: 'No resume uploaded' });
    }

    const resumePath = userResult.rows[0].resume_path;
    
    if (!fs.existsSync(resumePath)) {
      return res.status(400).json({ message: 'Resume file not found' });
    }

    // Extract text from resume
    const dataBuffer = fs.readFileSync(resumePath);
    const pdfData = await pdfParse(dataBuffer);
    const resumeText = pdfData.text;

    // Analyze both texts
    const resumeKeywords = extractKeywords(resumeText);
    const jobKeywords = extractKeywords(jobDescription);

    // Find missing keywords
    const missingKeywords = jobKeywords.filter(keyword => 
      !resumeKeywords.some(resumeKeyword => 
        resumeKeyword.toLowerCase() === keyword.toLowerCase()
      )
    );

    // Calculate match score
    const commonKeywords = jobKeywords.filter(keyword =>
      resumeKeywords.some(resumeKeyword =>
        resumeKeyword.toLowerCase() === keyword.toLowerCase()
      )
    );

    const matchScore = jobKeywords.length > 0 
      ? Math.round((commonKeywords.length / jobKeywords.length) * 100)
      : 0;

    res.json({
      matchScore,
      commonKeywords: commonKeywords.slice(0, 10),
      missingKeywords: missingKeywords.slice(0, 10),
      resumeKeywords: resumeKeywords.slice(0, 20),
      jobKeywords: jobKeywords.slice(0, 20)
    });
  } catch (error) {
    console.error('AI insights error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Helper function to extract keywords from text
const extractKeywords = (text) => {
  // Convert to lowercase and remove special characters
  const cleanText = text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ');

  // Tokenize and remove stop words
  const tokenizer = new natural.WordTokenizer();
  const tokens = tokenizer.tokenize(cleanText);
  
  // Remove stop words
  const stopWords = new Set(natural.stopwords);
  const filteredTokens = tokens.filter(token => 
    token.length > 2 && 
    !stopWords.has(token) &&
    !/^\d+$/.test(token) // Remove pure numbers
  );

  // Get word frequency
  const wordFreq = {};
  filteredTokens.forEach(token => {
    wordFreq[token] = (wordFreq[token] || 0) + 1;
  });

  // Sort by frequency and return top keywords
  return Object.entries(wordFreq)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 50)
    .map(([word]) => word);
};

module.exports = router;
