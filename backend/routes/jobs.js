const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { cache } = require('../config/redis');

const router = express.Router();

// Get all jobs for user (with caching)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const cacheKey = `jobs:${userId}`;

    // Try to get from cache first
    let jobs = await cache.get(cacheKey);

    if (!jobs) {
      // Fetch from database
      const result = await pool.query(
        `SELECT id, company, role, status, notes, job_description, 
                application_date, interview_date, offer_date, salary_range, 
                location, job_url, created_at, updated_at
         FROM jobs 
         WHERE user_id = $1 
         ORDER BY created_at DESC`,
        [userId]
      );

      jobs = result.rows;

      // Cache for 5 minutes
      await cache.set(cacheKey, jobs, 300);
    }

    res.json({ jobs });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get job by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      'SELECT * FROM jobs WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json({ job: result.rows[0] });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create new job
router.post('/', authenticateToken, [
  body('company').trim().notEmpty(),
  body('role').trim().notEmpty(),
  body('status').isIn(['applied', 'interview', 'offer', 'rejected'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const {
      company,
      role,
      status = 'applied',
      notes,
      job_description,
      application_date,
      interview_date,
      offer_date,
      salary_range,
      location,
      job_url
    } = req.body;

    const userId = req.user.id;

    const result = await pool.query(
      `INSERT INTO jobs (user_id, company, role, status, notes, job_description,
                        application_date, interview_date, offer_date, salary_range,
                        location, job_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [userId, company, role, status, notes, job_description,
       application_date, interview_date, offer_date, salary_range,
       location, job_url]
    );

    // Invalidate cache
    await cache.del(`jobs:${userId}`);

    // Update user streak
    await updateUserStreak(userId);

    res.status(201).json({
      message: 'Job created successfully',
      job: result.rows[0]
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update job
router.put('/:id', authenticateToken, [
  body('status').optional().isIn(['applied', 'interview', 'offer', 'rejected'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { id } = req.params;
    const userId = req.user.id;
    const updates = req.body;

    // Build dynamic query
    const setClause = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined) {
        setClause.push(`${key} = $${paramCount}`);
        values.push(updates[key]);
        paramCount++;
      }
    });

    if (setClause.length === 0) {
      return res.status(400).json({ message: 'No valid fields to update' });
    }

    setClause.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id, userId);

    const result = await pool.query(
      `UPDATE jobs 
       SET ${setClause.join(', ')}
       WHERE id = $${paramCount} AND user_id = $${paramCount + 1}
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Invalidate cache
    await cache.del(`jobs:${userId}`);

    res.json({
      message: 'Job updated successfully',
      job: result.rows[0]
    });
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete job
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      'DELETE FROM jobs WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Invalidate cache
    await cache.del(`jobs:${userId}`);

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Search jobs
router.get('/search/:query', authenticateToken, async (req, res) => {
  try {
    const { query } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT * FROM jobs 
       WHERE user_id = $1 AND (
         company ILIKE $2 OR 
         role ILIKE $2 OR 
         notes ILIKE $2
       )
       ORDER BY created_at DESC`,
      [userId, `%${query}%`]
    );

    res.json({ jobs: result.rows });
  } catch (error) {
    console.error('Search jobs error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Helper function to update user streak
const updateUserStreak = async (userId) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    await pool.query(
      `INSERT INTO user_streaks (user_id, date, applications_count)
       VALUES ($1, $2, 1)
       ON CONFLICT (user_id, date)
       DO UPDATE SET applications_count = user_streaks.applications_count + 1`,
      [userId, today]
    );
  } catch (error) {
    console.error('Update streak error:', error);
  }
};

module.exports = router;