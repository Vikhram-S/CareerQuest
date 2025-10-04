const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdf = require('pdf-parse');
const natural = require('natural');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = process.env.UPLOAD_PATH || './uploads';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `resume-${req.user.id}-${uniqueSuffix}.pdf`);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

// Extract keywords from PDF
const extractKeywords = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);
    
    // Clean and tokenize text
    const text = data.text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ');
    
    // Extract keywords using natural language processing
    const tokenizer = new natural.WordTokenizer();
    const tokens = tokenizer.tokenize(text);
    
    // Remove stop words and short words
    const stopWords = new Set(natural.stopwords);
    const keywords = tokens
      .filter(token => token.length > 2 && !stopWords.has(token))
      .filter(token => /^[a-z]+$/.test(token)); // Only alphabetic words
    
    // Count frequency
    const wordFreq = {};
    keywords.forEach(word => {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    });
    
    // Get top keywords
    const topKeywords = Object.entries(wordFreq)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 20)
      .map(([word, freq]) => ({ word, frequency: freq }));
    
    return topKeywords;
  } catch (error) {
    console.error('Error extracting keywords:', error);
    throw new Error('Failed to extract keywords from PDF');
  }
};

// Upload resume and extract keywords
router.post('/resume', authenticateToken, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    
    try {
      const keywords = await extractKeywords(filePath);
      
      // Clean up the file after processing
      fs.unlinkSync(filePath);
      
      res.json({
        message: 'Resume processed successfully',
        keywords,
        totalKeywords: keywords.length
      });
    } catch (error) {
      // Clean up file on error
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      throw error;
    }
  } catch (error) {
    console.error('Resume upload error:', error);
    res.status(500).json({ error: error.message || 'Failed to process resume' });
  }
});

// Analyze job description and compare with resume keywords
router.post('/analyze', authenticateToken, async (req, res) => {
  try {
    const { jobDescription, resumeKeywords } = req.body;
    
    if (!jobDescription || !resumeKeywords) {
      return res.status(400).json({ error: 'Job description and resume keywords are required' });
    }
    
    // Extract keywords from job description
    const jobText = jobDescription.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ');
    
    const tokenizer = new natural.WordTokenizer();
    const jobTokens = tokenizer.tokenize(jobText);
    
    const stopWords = new Set(natural.stopwords);
    const jobKeywords = jobTokens
      .filter(token => token.length > 2 && !stopWords.has(token))
      .filter(token => /^[a-z]+$/.test(token));
    
    // Count job keyword frequency
    const jobWordFreq = {};
    jobKeywords.forEach(word => {
      jobWordFreq[word] = (jobWordFreq[word] || 0) + 1;
    });
    
    const topJobKeywords = Object.entries(jobWordFreq)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 20)
      .map(([word, freq]) => ({ word, frequency: freq }));
    
    // Compare with resume keywords
    const resumeWords = new Set(resumeKeywords.map(k => k.word));
    const jobWords = new Set(topJobKeywords.map(k => k.word));
    
    const matchingKeywords = [...resumeWords].filter(word => jobWords.has(word));
    const missingKeywords = [...jobWords].filter(word => !resumeWords.has(word));
    
    // Calculate match score
    const matchScore = Math.round((matchingKeywords.length / jobWords.size) * 100);
    
    res.json({
      jobKeywords: topJobKeywords,
      matchingKeywords,
      missingKeywords,
      matchScore,
      analysis: {
        totalJobKeywords: jobWords.size,
        totalResumeKeywords: resumeWords.size,
        matchingCount: matchingKeywords.length,
        missingCount: missingKeywords.length
      }
    });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze job description' });
  }
});

module.exports = router;
