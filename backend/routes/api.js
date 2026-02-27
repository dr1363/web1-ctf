const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const { register, login } = require('../controllers/authController');
const { getVault, getDashboard, transfer } = require('../controllers/vaultController');
const { verifyToken, requireAdmin } = require('../middleware/jwtAuth');

// ── Auth Routes ──────────────────────────────────────────────────
// POST /api/v1/register
router.post('/register', register);

// POST /api/v1/login
router.post('/login', login);

// ── Dashboard Route ──────────────────────────────────────────────
// GET /api/v1/dashboard  (any authenticated user)
router.get('/dashboard', verifyToken, getDashboard);

// POST /api/v1/transfer (authenticated users)
router.post('/transfer', verifyToken, transfer);

// ── Vault Route ──────────────────────────────────────────────────
// GET /api/v1/vault  (admin only)
router.get('/vault', verifyToken, requireAdmin, getVault);

// ── Public Key Endpoint ──────────────────────────────────────────
// GET /api/v1/certs
// "Transparency" endpoint — serves the signing public key.
// Note from dev: "Required for client-side JWT verification per PCI-DSS §8.2"
router.get('/certs', (req, res) => {
    try {
        const publicKey = fs.readFileSync(
            path.join(__dirname, '..', 'keys', 'public.pem'),
            'utf8'
        );
        res.setHeader('Content-Type', 'application/x-pem-file');
        res.setHeader('Content-Disposition', 'inline; filename="public.pem"');
        // <!-- Developer Note: RS256 public key. Algorithm configured in jwtAuth.js -->
        res.send(publicKey);
    } catch (err) {
        res.status(500).json({ error: 'Key not available.' });
    }
});

// ── API Docs Hint ────────────────────────────────────────────────
// GET /api/v1/docs
router.get('/docs', (req, res) => {
    res.json({
        version: '1.0.0',
        issuer: 'GlobalSecureTrust',
        endpoints: [
            { method: 'POST', path: '/api/v1/register', auth: false, description: 'Create account' },
            { method: 'POST', path: '/api/v1/login', auth: false, description: 'Authenticate and receive JWT' },
            { method: 'GET', path: '/api/v1/dashboard', auth: 'Bearer JWT', description: 'Account dashboard' },
            { method: 'POST', path: '/api/v1/transfer', auth: 'Bearer JWT', description: 'Transfer funds between accounts' },
            { method: 'GET', path: '/api/v1/vault', auth: 'Bearer JWT (admin)', description: 'Admin vault' },
            { method: 'GET', path: '/api/v1/certs', auth: false, description: 'Signing public key (PEM)' },
        ],
        jwtInfo: {
            defaultAlgorithm: 'RS256',
            supportedAlgorithms: ['RS256', 'HS256'],
            keyId: './keys/public.pem'
        }
    });
});

module.exports = router;
