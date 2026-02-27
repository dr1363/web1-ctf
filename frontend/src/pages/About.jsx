import React from 'react';
import { Link } from 'react-router-dom';
import {
    Shield, Lock, Globe, Award, ChevronRight, Users, Building2,
    TrendingUp, Eye, Key, Cpu, Server, Fingerprint, Database,
    Clock, MapPin, Landmark, BadgeCheck, Sparkles
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import './About.css';

// Stars for background
function generateStars(count) {
    const stars = [];
    for (let i = 0; i < count; i++) {
        stars.push({
            x: Math.random() * 100,
            y: Math.random() * 100,
            size: Math.random() * 2.5 + 0.5,
            delay: Math.random() * 4,
            duration: Math.random() * 3 + 2,
        });
    }
    return stars;
}

const STARS = generateStars(60);

const MILESTONES = [
    { year: '2009', title: 'Founded', desc: 'Global Secure Trust established in Mumbai with RBI banking license and initial PCI-DSS certification.', icon: <Landmark size={18} /> },
    { year: '2012', title: 'Digital Expansion', desc: 'Launched net banking platform with 256-bit TLS encryption and two-factor authentication.', icon: <Globe size={18} /> },
    { year: '2016', title: 'API-First Architecture', desc: 'Migrated to microservices. Introduced REST API with RS256 JWT authentication for enterprise clients.', icon: <Cpu size={18} /> },
    { year: '2019', title: '1 Million Customers', desc: 'Crossed the 1M active user milestone. Deployed hardware security modules (HSMs) for key management.', icon: <Users size={18} /> },
    { year: '2022', title: 'Zero-Knowledge Vault', desc: 'Launched the Zero-Knowledge Vault architecture — end-to-end encrypted asset storage for institutional clients.', icon: <Lock size={18} /> },
    { year: '2025', title: 'Next-Gen Platform', desc: 'Released v2.1 with asymmetric JWT signing, real-time threat detection, and sub-50ms API response times.', icon: <Sparkles size={18} /> },
];

const LEADERS = [
    { name: 'Rahul Kumar', role: 'CEO & Founder', initials: 'RK', accent: '#22c55e' },
    { name: 'Jay Gurav', role: 'Chief Technology Officer', initials: 'JG', accent: '#3b82f6' },
    { name: 'Smriti', role: 'Chief Security Officer', initials: 'SM', accent: '#a855f7' },
    { name: 'Hemraj Ghanchi', role: 'Chief Financial Officer', initials: 'HG', accent: '#f59e0b' },
];

const SECURITY_FEATURES = [
    { icon: <Shield size={22} />, title: 'RS256 JWT Auth', desc: 'Asymmetric RSA-2048 key pairs for token signing. Public key transparency via /api/v1/certs endpoint.' },
    { icon: <Server size={22} />, title: 'HSM Key Storage', desc: 'Private keys stored in FIPS 140-2 Level 3 certified hardware security modules.' },
    { icon: <Fingerprint size={22} />, title: 'Biometric MFA', desc: 'Multi-factor authentication with fingerprint, face ID, and TOTP support across all platforms.' },
    { icon: <Database size={22} />, title: 'Encrypted at Rest', desc: 'AES-256 database encryption with WAL journaling. Zero plaintext storage of sensitive data.' },
    { icon: <Eye size={22} />, title: 'Real-Time Audit', desc: 'Every API call logged with IP, user agent, and timestamp. Immutable audit trail for compliance.' },
    { icon: <Key size={22} />, title: 'Key Rotation', desc: 'Automated 90-day key rotation with seamless rollover. Old tokens gracefully expired.' },
];

const VALUES = [
    { icon: <Lock size={24} />, title: 'Security First', desc: 'Every line of code, every API endpoint, every infrastructure decision — security is the foundation, not an afterthought.' },
    { icon: <Eye size={24} />, title: 'Radical Transparency', desc: 'Open audit logs, public signing certificates, and transparent security policies. Trust is earned through visibility.' },
    { icon: <TrendingUp size={24} />, title: 'Relentless Innovation', desc: 'From RSA-2048 to zero-knowledge proofs — we adopt cryptographic best practices before they become industry standard.' },
];

export default function About() {
    const { token } = useAuth();

    return (
        <div className="about-page">
            {/* Space Background */}
            <div className="space-bg">
                {STARS.map((s, i) => (
                    <div
                        key={i}
                        className="star"
                        style={{
                            left: `${s.x}%`,
                            top: `${s.y}%`,
                            width: `${s.size}px`,
                            height: `${s.size}px`,
                            animationDelay: `${s.delay}s`,
                            animationDuration: `${s.duration}s`,
                        }}
                    />
                ))}
            </div>

            {/* Nebula Glows */}
            <div className="nebula nebula-1" />
            <div className="nebula nebula-2" />
            <div className="nebula nebula-3" />

            {/* ── Hero Section ─────────────────────────────────────── */}
            <section className="about-hero section">
                <div className="container">
                    <div className="about-hero-content fade-in-up">
                        <div className="about-badge">
                            <Building2 size={14} />
                            About Global Secure Trust
                        </div>
                        <h1 className="about-hero-title">
                            Building India's Most Secure
                            <br />
                            <span className="about-accent">Digital Banking Platform</span>
                        </h1>
                        <p className="about-hero-desc">
                            Founded in 2009, Global Secure Trust has grown from a Mumbai-based fintech startup
                            into India's most trusted digital bank — serving over 1.2 million customers with
                            military-grade cryptographic infrastructure and an unwavering commitment to transparency.
                        </p>
                        <div className="about-hero-stats">
                            <div className="about-mini-stat">
                                <span className="mini-stat-value">16+</span>
                                <span className="mini-stat-label">Years of Trust</span>
                            </div>
                            <div className="about-stat-divider" />
                            <div className="about-mini-stat">
                                <span className="mini-stat-value">1.2M+</span>
                                <span className="mini-stat-label">Active Users</span>
                            </div>
                            <div className="about-stat-divider" />
                            <div className="about-mini-stat">
                                <span className="mini-stat-value">99.99%</span>
                                <span className="mini-stat-label">Uptime SLA</span>
                            </div>
                            <div className="about-stat-divider" />
                            <div className="about-mini-stat">
                                <span className="mini-stat-value">₹4.2Cr+</span>
                                <span className="mini-stat-label">Assets Managed</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Mission & Values ────────────────────────────────── */}
            <section className="about-values section">
                <div className="container">
                    <div className="section-header fade-in-up">
                        <h2>Our Core Values</h2>
                        <p>The principles that guide every decision at Global Secure Trust.</p>
                    </div>
                    <div className="values-grid">
                        {VALUES.map((v, i) => (
                            <div key={i} className="value-card fade-in-up" style={{ animationDelay: `${i * 0.12}s` }}>
                                <div className="value-icon-wrapper">
                                    <div className="value-icon">{v.icon}</div>
                                    <div className="value-glow" />
                                </div>
                                <h3>{v.title}</h3>
                                <p>{v.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Timeline ────────────────────────────────────────── */}
            <section className="about-timeline section">
                <div className="container">
                    <div className="section-header fade-in-up">
                        <h2>Our Journey</h2>
                        <p>From a bold idea to India's most advanced digital bank.</p>
                    </div>
                    <div className="timeline">
                        {MILESTONES.map((m, i) => (
                            <div
                                key={i}
                                className={`timeline-item fade-in-up ${i % 2 === 0 ? 'left' : 'right'}`}
                                style={{ animationDelay: `${i * 0.1}s` }}
                            >
                                <div className="timeline-connector">
                                    <div className="timeline-dot">
                                        {m.icon}
                                    </div>
                                </div>
                                <div className="timeline-card card">
                                    <span className="timeline-year">{m.year}</span>
                                    <h3>{m.title}</h3>
                                    <p>{m.desc}</p>
                                </div>
                            </div>
                        ))}
                        <div className="timeline-line" />
                    </div>
                </div>
            </section>

            {/* ── Leadership ──────────────────────────────────────── */}
            <section className="about-team section">
                <div className="container">
                    <div className="section-header fade-in-up">
                        <h2>Leadership Team</h2>
                        <p>Industry veterans with decades of combined experience in banking, cryptography, and fintech.</p>
                    </div>
                    <div className="team-grid">
                        {LEADERS.map((l, i) => (
                            <div key={i} className="team-card fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
                                <div
                                    className="team-avatar"
                                    style={{
                                        background: `linear-gradient(135deg, ${l.accent}22, ${l.accent}08)`,
                                        borderColor: `${l.accent}40`,
                                        color: l.accent,
                                    }}
                                >
                                    {l.initials}
                                </div>
                                <h4>{l.name}</h4>
                                <span className="team-role">{l.role}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Security Infrastructure ─────────────────────────── */}
            <section className="about-security section">
                <div className="container">
                    <div className="section-header fade-in-up">
                        <h2>Security Infrastructure</h2>
                        <p>A multi-layered defense architecture designed to protect every byte of your data.</p>
                    </div>
                    <div className="security-grid">
                        {SECURITY_FEATURES.map((f, i) => (
                            <div key={i} className="security-card card fade-in-up" style={{ animationDelay: `${i * 0.08}s` }}>
                                <div className="security-icon">{f.icon}</div>
                                <h3>{f.title}</h3>
                                <p>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                    <div className="compliance-bar fade-in-up">
                        <div className="compliance-item">
                            <BadgeCheck size={16} />
                            <span>PCI-DSS Level 1</span>
                        </div>
                        <div className="compliance-item">
                            <BadgeCheck size={16} />
                            <span>ISO 27001</span>
                        </div>
                        <div className="compliance-item">
                            <BadgeCheck size={16} />
                            <span>SOC 2 Type II</span>
                        </div>
                        <div className="compliance-item">
                            <BadgeCheck size={16} />
                            <span>RBI Compliant</span>
                        </div>
                        <div className="compliance-item">
                            <BadgeCheck size={16} />
                            <span>DICGC Member</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── CTA ─────────────────────────────────────────────── */}
            <section className="about-cta section">
                <div className="container">
                    <div className="about-cta-inner card-glass fade-in-up">
                        <div className="about-cta-icon">
                            <Shield size={40} />
                        </div>
                        <h2>Ready to experience next-gen banking?</h2>
                        <p>Join over 1.2 million customers who trust us with their financial future.</p>
                        <div className="about-cta-actions">
                            {token ? (
                                <Link to="/dashboard" className="btn btn-primary btn-lg">
                                    Go to Dashboard <ChevronRight size={18} />
                                </Link>
                            ) : (
                                <>
                                    <Link to="/register" className="btn btn-primary btn-lg">
                                        Open Free Account <ChevronRight size={18} />
                                    </Link>
                                    <Link to="/login" className="btn btn-outline btn-lg">
                                        Sign In
                                    </Link>
                                </>
                            )}
                        </div>
                        <div className="about-cta-trust">
                            <Shield size={13} /> PCI-DSS Level 1 &nbsp;·&nbsp;
                            <Lock size={13} /> RBI Licensed &nbsp;·&nbsp;
                            <Award size={13} /> ISO 27001 Certified
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
