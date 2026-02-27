const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const { createUser, getUserByUsername, logAudit } = require('../config/database');

const PRIVATE_KEY = fs.readFileSync(path.join(__dirname, '..', 'keys', 'private.pem'), 'utf8');
const SALT_ROUNDS = 12;

async function register(req, res) {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required.' });
        }

        if (username.length < 3 || username.length > 20) {
            return res.status(400).json({ error: 'Username must be 3–20 characters.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters.' });
        }

        // Block registering as 'admin'
        if (username.toLowerCase() === 'admin') {
            return res.status(400).json({ error: 'That username is reserved.' });
        }

        const existing = getUserByUsername(username);
        if (existing) {
            return res.status(409).json({ error: 'Username already exists.' });
        }

        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
        const userId = createUser(username, passwordHash);

        logAudit(userId, `Account created`, req.ip, req.get('User-Agent'));

        return res.status(201).json({
            message: 'Account created successfully. Welcome to Global Secure Trust.',
            username
        });

    } catch (err) {
        if (err.message && err.message.includes('UNIQUE constraint failed')) {
            return res.status(409).json({ error: 'Username already exists.' });
        }
        console.error('[register]', err);
        return res.status(500).json({ error: 'Internal server error.' });
    }
}

async function login(req, res) {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required.' });
        }

        const user = getUserByUsername(username);

        if (!user) {
            // Uniform error to prevent username enumeration
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        const passwordMatch = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatch) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        // Sign with RS256 — asymmetric, private key signs
        // The kid field points to the public key file for verification routing
        const payload = {
            id: user.id,
            username: user.username,
            role: user.role,
            accountNumber: user.account_number,
        };

        const token = jwt.sign(payload, PRIVATE_KEY, {
            algorithm: 'RS256',
            expiresIn: '24h',
            issuer: 'GlobalSecureTrust',
            header: {
                alg: 'RS256',
                kid: './keys/public.pem',  // Hint: this is the kid used for verification routing
                typ: 'JWT'
            }
        });

        logAudit(user.id, `Successful login from IP: ${req.ip}`, req.ip, req.get('User-Agent'));

        return res.status(200).json({
            message: `Welcome back, ${user.username}.`,
            token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                accountNumber: user.account_number,
                balance: user.balance
            }
        });

    } catch (err) {
        console.error('[login]', err);
        return res.status(500).json({ error: 'Internal server error.' });
    }
}

module.exports = { register, login };
