const { getUserById, getTransactions, getAuditLogs, logAudit, transferFunds } = require('../config/database');
require('dotenv').config();

const FLAG = process.env.FLAG || 'HackCTF{flag_not_configured}';

function getVault(req, res) {
    try {
        const user = getUserById(req.user.id);

        // Double-check role in database (belt and suspenders)
        // Actually wait — we trust the JWT claim for this CTF. The whole point!
        // (In production you'd ALWAYS re-verify from DB... but where's the fun in that?)

        logAudit(req.user.id, `VAULT ACCESS GRANTED — role:${req.user.role}`, req.ip, req.get('User-Agent'));

        return res.status(200).json({
            status: 'UNLOCKED',
            message: '🏦 Welcome to the Global Secure Trust Vault, Administrator.',
            flag: FLAG,
            vaultContents: {
                classifiedDocuments: [
                    { id: 'DOC-001', name: 'Q4 Financial Projections', classification: 'TOP SECRET' },
                    { id: 'DOC-002', name: 'Executive Compensation Report', classification: 'CONFIDENTIAL' },
                    { id: 'DOC-003', name: 'Whistleblower Complaint — Ref#2024-77', classification: 'RESTRICTED' },
                ],
                systemKeys: [
                    { name: 'Master Encryption Key', value: FLAG },
                    { name: 'Database Root Password', value: 'You found it! 🎉' },
                ]
            },
            accessLog: {
                grantedTo: req.user.username,
                role: req.user.role,
                timestamp: new Date().toISOString(),
                method: 'JWT Bearer Token',
            }
        });

    } catch (err) {
        console.error('[vault]', err);
        return res.status(500).json({ error: 'Internal server error.' });
    }
}

function getDashboard(req, res) {
    try {
        const user = getUserById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        const transactions = getTransactions(user.id);
        const auditLogs = getAuditLogs(user.id);

        logAudit(user.id, `Dashboard accessed`, req.ip, req.get('User-Agent'));

        return res.status(200).json({
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                accountNumber: user.account_number,
                balance: user.balance,
                memberSince: user.created_at
            },
            transactions,
            auditLogs
        });

    } catch (err) {
        console.error('[dashboard]', err);
        return res.status(500).json({ error: 'Internal server error.' });
    }
}

function transfer(req, res) {
    console.log(`[API] Entering transfer controller for user ${req.user?.id}`);
    try {
        const { recipientAccountNumber, amount } = req.body;

        // --- HONEYPOT: Negative Transfer ---
        if (amount <= 0) {
            const hint = amount < 0
                ? "🚨 Nice try, but reversed transfers are for bounty hunters. Security team notified."
                : "Invalid transfer amount.";

            logAudit(req.user.id, `HONEYPOT TRIGGERED: Negative Transfer Attempt (${amount} INR)`, req.ip, req.get('User-Agent'));

            return res.status(400).json({
                error: 'Invalid transfer parameters.',
                detail: hint
            });
        }

        // --- HONEYPOT: XSS Attempt ---
        const xssPattern = /<script|alert\(|onerror=|onload=|<img|<svg/i;
        if (xssPattern.test(recipientAccountNumber)) {
            logAudit(req.user.id, `HONEYPOT TRIGGERED: XSS Attempt in recipient field`, req.ip, req.get('User-Agent'));

            return res.status(400).json({
                error: 'Security isolation triggered.',
                detail: "⚠️ XSS payload detected. Encryption layer 'Vortex' has isolated your session. Good luck with the bypass."
            });
        }

        if (!recipientAccountNumber || !amount) {
            return res.status(400).json({ error: 'Invalid transfer parameters.' });
        }

        transferFunds(req.user.id, recipientAccountNumber, amount);

        return res.status(200).json({ message: 'Transfer successful!' });

    } catch (err) {
        console.error('[API:TRANSFER_ERROR]', {
            message: err.message,
            recipient: recipientAccountNumber,
            amount,
            userId: req.user.id
        });
        return res.status(400).json({
            error: err.message || 'Transfer failed.',
            detail: 'Check recipient account number and balance.'
        });
    }
}

module.exports = { getVault, getDashboard, transfer };
