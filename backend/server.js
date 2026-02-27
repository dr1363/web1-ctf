require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

// Initialize database on startup
const db = require('./config/database');
db.getDb();

const apiRouter = require('./routes/api');
const staticRouter = require('./routes/static');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Root Test Route ───────────────────────────────────────────────
app.get('/', (req, res) => {
    res.send(`
        <div style="font-family: sans-serif; text-align: center; margin-top: 50px;">
            <h1 style="color: #004d40;">🏦 Global Secure Trust — API ACTIVE</h1>
            <p>The backend is reachable. Use the frontend at <a href="http://127.0.0.1:5174">http://127.0.0.1:5174</a> to start the CTF.</p>
        </div>
    `);
});

// ── Middleware ────────────────────────────────────────────────────
app.use(cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:5174', 'http://127.0.0.1:5174'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Keep event loop alive for background execution
setInterval(() => { }, 1000000);

// Simulated latency middleware (makes it feel like a real bank)
app.use((req, res, next) => {
    const delay = Math.floor(Math.random() * 200) + 300; // 300–500ms
    setTimeout(next, delay);
});

// Request logger
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} — IP: ${req.ip}`);
    next();
});

// API routes
app.use('/api/v1', apiRouter);

// Static/meta routes (robots.txt, security.txt)
app.use('/', staticRouter);

// ── Health Check ──────────────────────────────────────────────────
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'Global Secure Trust API',
        version: '2.1.0',
        timestamp: new Date().toISOString()
    });
});

// ── 404 Handler ───────────────────────────────────────────────────
app.use((req, res) => {
    console.warn(`[404] ${req.method} ${req.path} — IP: ${req.ip}`);
    res.status(404).json({
        error: 'Not Found',
        message: `The endpoint ${req.method} ${req.path} does not exist.`
    });
});

// ── Global Error Handler ──────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('[ERROR]', err);
    res.status(500).json({
        error: 'Internal Server Error',
        message: 'An unexpected error occurred.'
    });
});

// ── Start Server ──────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════╗
║      GLOBAL SECURE TRUST — API SERVER             ║
║      Running on http://localhost:${PORT}              ║
║      Environment: ${process.env.NODE_ENV || 'development'}                    ║
╚═══════════════════════════════════════════════════╝
  `);
});

module.exports = app;
