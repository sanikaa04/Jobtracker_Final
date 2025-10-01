// ===== app.js =====
const express = require('express');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json()); // For parsing JSON payloads
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');

app.use(session({
    secret: process.env.SESSION_SECRET || 'defaultsecret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true in production with HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// API Routes
const authRoutes = require('./routes/auth');
const jobRoutes = require('./routes/jobs');

// Mount routes properly for Express 5.x
app.use('/', authRoutes);
app.use('/', jobRoutes);

// Serve React app for all non-API routes
app.get('*', (req, res) => {
    // Don't serve React app for API routes
    if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'API endpoint not found' });
    }
    
    // Serve React app for all other routes
    res.sendFile(path.join(__dirname, 'client', 'build', 'index.html'));
});

// Start server
const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
//Terminal 1 (React)
//Set port to 5000 (PowerShell way)
//$env:PORT=5000
// Start React
//npm start
//Terminal 2 (Node.js)
//node app.js

