const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

// Serve the robots.txt with hints
router.get('/robots.txt', (req, res) => {
    res.setHeader('Content-Type', 'text/plain');
    res.send(`User-agent: *
Disallow: /admin/
Disallow: /api/v1/vault

# Global Secure Trust — Security Policy v1.2
# For transparency and compliance, the signing certificate is available at:
# /api/v1/certs
#
# Internal developer resources:
# /api/v1/docs
`);
});

// Serve a "hidden" hint on /.well-known/security.txt
router.get('/.well-known/security.txt', (req, res) => {
    res.setHeader('Content-Type', 'text/plain');
    res.send(`Contact: security@globalsecuretrust.com
Encryption: https://globalsecuretrust.com/api/v1/certs
Policy: https://globalsecuretrust.com/security-policy
Acknowledgments: https://globalsecuretrust.com/hall-of-fame

# Note: Our JWT implementation uses RS256 by default.
# Key material is accessible at /api/v1/certs for client verification.
`);
});

module.exports = router;
