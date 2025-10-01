const express = require('express');
const db = require('../database/db');
const router = express.Router();

// === API: Get all jobs for user ===
router.get('/api/jobs', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json('Unauthorized');
    }

    db.all(`SELECT * FROM jobs WHERE user_id = ? ORDER BY id DESC`, [req.session.userId], (err, jobs) => {
        if (err) {
            console.error('❌ Get jobs error:', err.message);
            return res.status(500).json('Error loading jobs');
        }
        res.json(jobs);
    });
});

// === API: Add new job ===
router.post('/api/jobs', (req, res) => {
    const { title, company, status } = req.body;
    
    if (!req.session.userId) {
        return res.status(401).json('Unauthorized');
    }

    if (!title || !company || !status) {
        return res.status(400).json('Title, company, and status are required');
    }

    db.run(`
        INSERT INTO jobs (title, company, status, user_id)
        VALUES (?, ?, ?, ?)
    `, [title, company, status, req.session.userId], function(err) {
        if (err) {
            console.error('❌ Add job error:', err.message);
            return res.status(500).json('Error adding job');
        }
        res.json({ 
            message: 'Job added successfully',
            jobId: this.lastID 
        });
    });
});

// === API: Update job status ===
router.put('/api/jobs/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!req.session.userId) {
        return res.status(401).json('Unauthorized');
    }

    if (!status) {
        return res.status(400).json('Status is required');
    }

    db.run(`
        UPDATE jobs 
        SET status = ? 
        WHERE id = ? AND user_id = ?
    `, [status, id, req.session.userId], function(err) {
        if (err) {
            console.error('❌ Update job error:', err.message);
            return res.status(500).json('Error updating job');
        }
        if (this.changes === 0) {
            return res.status(404).json('Job not found');
        }
        res.json({ message: 'Job updated successfully' });
    });
});

// === API: Delete job ===
router.delete('/api/jobs/:id', (req, res) => {
    const { id } = req.params;
    
    if (!req.session.userId) {
        return res.status(401).json('Unauthorized');
    }

    db.run(`
        DELETE FROM jobs 
        WHERE id = ? AND user_id = ?
    `, [id, req.session.userId], function(err) {
        if (err) {
            console.error('❌ Delete job error:', err.message);
            return res.status(500).json('Error deleting job');
        }
        if (this.changes === 0) {
            return res.status(404).json('Job not found');
        }
        res.json({ message: 'Job deleted successfully' });
    });
});

// === Legacy routes for backward compatibility ===
router.post('/add', (req, res) => {
    const { title, company, status } = req.body;
    if (!req.session.userId) return res.redirect('/login');

    db.run(`
        INSERT INTO jobs (title, company, status, user_id)
        VALUES (?, ?, ?, ?)
    `, [title, company, status, req.session.userId], (err) => {
        if (err) {
            console.error('❌ Add job error:', err.message);
            return res.send('Error adding job');
        }
        res.redirect('/dashboard');
    });
});

module.exports = router;
