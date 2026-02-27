import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Globe, Phone, Mail, Lock } from 'lucide-react';
import './Footer.css';

export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer-inner container">
                <div className="footer-grid">
                    {/* Brand */}
                    <div className="footer-brand">
                        <div className="footer-logo">
                            <Shield size={18} />
                            <span>Global Secure Trust</span>
                        </div>
                        <p className="footer-desc">
                            Next-generation digital banking with military-grade security infrastructure.
                            PCI-DSS Level 1 compliant since 2009.
                        </p>
                        <div className="footer-badges">
                            <span className="footer-badge">🔒 256-bit SSL</span>
                            <span className="footer-badge">✓ PCI-DSS L1</span>
                            <span className="footer-badge">🇮🇳 RBI Licensed</span>
                        </div>
                    </div>

                    {/* Links */}
                    <div className="footer-col">
                        <h4>Banking</h4>
                        <ul>
                            <li><Link to="/dashboard">My Account</Link></li>
                            <li><Link to="/register">Open Account</Link></li>
                            <li><Link to="/login">Net Banking</Link></li>
                            <li><Link to="/about">About Us</Link></li>
                        </ul>
                    </div>

                    <div className="footer-col">
                        <h4>Security</h4>
                        <ul>
                            <li><a href="/robots.txt" target="_blank" rel="noreferrer">Security Policy</a></li>
                            <li><a href="/.well-known/security.txt" target="_blank" rel="noreferrer">Responsible Disclosure</a></li>
                            <li><a href="/api/v1/docs" target="_blank" rel="noreferrer">API Documentation</a></li>
                            <li><a href="/api/v1/certs" target="_blank" rel="noreferrer">Signing Certificate</a></li>
                        </ul>
                    </div>

                    <div className="footer-col">
                        <h4>Contact</h4>
                        <ul>
                            <li><span><Mail size={13} /> security@globalsecuretrust.com</span></li>
                            <li><span><Phone size={13} /> 1800-GST-BANK</span></li>
                            <li><span><Globe size={13} /> Mumbai, Maharashtra</span></li>
                        </ul>
                    </div>
                </div>

                <hr className="divider" />

                <div className="footer-bottom">
                    <p>© 2025 Global Secure Trust Bank Ltd. All rights reserved.</p>
                    <p className="footer-note">
                        {/* Developer Note: JWT verified via RS256. Transparency cert at /api/v1/certs */}
                        Regulated by RBI · Member of DICGC · IRDAI Licensed
                    </p>
                </div>
            </div>
        </footer>
    );
}
