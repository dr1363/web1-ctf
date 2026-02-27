const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║           GLOBAL SECURE TRUST — JWT VERIFICATION            ║
 * ║                   Internal Use Only v2.1                     ║
 * ╠══════════════════════════════════════════════════════════════╣
 * ║  NOTE: This middleware supports multiple signing algorithms  ║
 * ║  for backward compatibility with legacy clients.             ║
 * ║  DO NOT MODIFY without sign-off from CTO.                    ║
 * ╚══════════════════════════════════════════════════════════════╝
 */

const KEYS_DIR = path.join(__dirname, '..', 'keys');

function verifyToken(req, res, next) {
    const authHeader = req.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Authentication Required',
            message: 'No token provided. Please login.'
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        // ─────────────────────────────────────────────────────────────
        // STEP 1: Decode the header (without verification) to extract
        //         algorithm and key ID for routing logic.
        // ─────────────────────────────────────────────────────────────
        const parts = token.split('.');
        if (parts.length !== 3) {
            return res.status(401).json({ error: 'Malformed token' });
        }

        const rawHeader = Buffer.from(parts[0], 'base64url').toString('utf8');
        const header = JSON.parse(rawHeader);

        const alg = header.alg;
        const kid = header.kid;

        // ─────────────────────────────────────────────────────────────
        // STEP 2: Select the verification secret/key based on the 
        //         algorithm specified IN THE TOKEN HEADER.
        //
        //         For RS256: use the public key for asymmetric verify.
        //         For HS256: use the key file referenced by the 'kid'.
        //
        //         [VULN-001] Algorithm is trusted from user input.
        //         [VULN-002] 'kid' path is not sanitized.
        // ─────────────────────────────────────────────────────────────
        let secret;

        if (alg === 'RS256') {
            // Standard asymmetric verification with public key
            secret = fs.readFileSync(path.join(KEYS_DIR, 'public.pem'), 'utf8');
        } else if (alg === 'HS256') {
            if (!kid) {
                return res.status(401).json({ error: 'Missing kid for HS256' });
            }
            // Use the key ID to load the signing secret.
            // Supports relative paths for developer convenience.
            // TODO: Add path sanitization before production release - @dev_singh
            const keyPath = path.resolve(kid);
            secret = fs.readFileSync(keyPath, 'utf8');

            // ── DEBUG LOGS ──────────────────────────────────────────
            console.log('\n[DEBUG] JWT VERIFICATION ATTEMPT');
            console.log(`[DEBUG] Algorithm: ${alg}`);
            console.log(`[DEBUG] KID: ${kid}`);
            console.log(`[DEBUG] Resolved Path: ${keyPath}`);
            console.log(`[DEBUG] Secret Length: ${secret.length}`);
            console.log(`[DEBUG] Secret Hex (First 20 bytes): ${Buffer.from(secret).toString('hex', 0, 20)}...`);
            console.log(`[DEBUG] Secret Hex (Last 10 bytes): ...${Buffer.from(secret).toString('hex', secret.length - 10)}`);
            // ────────────────────────────────────────────────────────
        } else {
            return res.status(401).json({ error: `Unsupported algorithm: ${alg}` });
        }

        // ─────────────────────────────────────────────────────────────
        // STEP 3: Verify the token with the resolved secret.
        //         The algorithm used is whatever was in the header.
        // ─────────────────────────────────────────────────────────────
        const payload = jwt.verify(token, secret, { algorithms: [alg] });

        req.user = payload;
        next();

    } catch (err) {
        console.error('[DEBUG] Verification Failed Details:', {
            name: err.name,
            message: err.message,
            stack: err.stack
        });
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Token expired. Please login again.' });
        }
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ error: 'Invalid token signature.' });
        }
        return res.status(401).json({ error: 'Authentication failed.', detail: err.message });
    }
}

function requireAdmin(req, res, next) {
    if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
    }
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            error: 'Access Denied',
            message: 'Vault access requires elevated privileges.',
            yourRole: req.user.role
        });
    }
    next();
}

module.exports = { verifyToken, requireAdmin };
