const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../database/db');
const router = express.Router();

// === API: Check authentication status ===
router.get('/api/auth/status', (req, res) => {
    if (req.session.userId) {
        db.get('SELECT id, username FROM users WHERE id = ?', [req.session.userId], (err, user) => {
            if (err || !user) {
                return res.json({ authenticated: false });
            }
            res.json({ authenticated: true, user });
        });
    } else {
        res.json({ authenticated: false });
    }
});

// === API: Register user ===
router.post('/api/auth/register', async (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json('Username and password are required');
    }

    try {
        const hash = await bcrypt.hash(password, 10);
        db.run(
            `INSERT INTO users (username, password) VALUES (?, ?)`,
            [username, hash],
            function (err) {
                if (err) {
                    console.error('❌ Registration error:', err.message);
                    return res.status(400).json('User already exists or error occurred.');
                }
                req.session.userId = this.lastID;
                res.json({ 
                    message: 'Registration successful',
                    user: { id: this.lastID, username }
                });
            }
        );
    } catch (error) {
        res.status(500).json('Internal server error');
    }
});

// === API: Handle login ===
router.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json('Username and password are required');
    }

    db.get(`SELECT * FROM users WHERE LOWER(username) = LOWER(?)`, [username], async (err, user) => {
        if (err) {
            console.error('❌ DB Error:', err.message);
            return res.status(500).json('Internal error');
        }

        if (!user) {
            console.log('⚠️ No user found with username:', username);
            return res.status(401).json('Invalid login credentials');
        }

        try {
            const match = await bcrypt.compare(password, user.password);
            if (!match) {
                console.log('⚠️ Password mismatch for:', username);
                return res.status(401).json('Invalid login credentials');
            }

            console.log('✅ Login successful for:', username);
            req.session.userId = user.id;
            res.json({ 
                message: 'Login successful',
                user: { id: user.id, username: user.username }
            });
        } catch (error) {
            res.status(500).json('Internal server error');
        }
    });
});

// === API: Logout ===
router.get('/api/auth/logout', (req, res) => {
    req.session.destroy(() => {
        res.json({ message: 'Logged out successfully' });
    });
});

// === Legacy routes for backward compatibility ===
router.get('/register', (req, res) => res.render('register'));
router.get('/login', (req, res) => res.render('login'));
router.get('/dashboard', (req, res) => {
    if (!req.session.userId) return res.redirect('/login');
    db.all(`SELECT * FROM jobs WHERE user_id = ?`, [req.session.userId], (err, jobs) => {
        if (err) {
            console.error('❌ Dashboard error:', err.message);
            return res.send('Error loading dashboard');
        }
        res.render('dashboard', { jobs });
    });
});
router.get('/logout', (req, res) => {
    req.session.destroy(() => res.redirect('/login'));
});
router.get('/', (req, res) => res.render('index'));

module.exports = router;
