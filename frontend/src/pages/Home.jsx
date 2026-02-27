import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Lock, TrendingUp, Globe, Award, ChevronRight, Zap, Eye, Key } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import './Home.css';

const FEATURES = [
    { icon: <Shield size={22} />, title: 'Military-Grade Security', desc: 'RS256 asymmetric JWT authentication with rotating key pairs and strict audit logging.' },
    { icon: <Zap size={22} />, title: 'Instant Transfers', desc: 'Real-time payment processing across 150+ countries with sub-second transaction settlement.' },
    { icon: <TrendingUp size={22} />, title: 'Smart Analytics', desc: 'AI-powered spending insights and investment recommendations tailored to your profile.' },
    { icon: <Globe size={22} />, title: 'Global Coverage', desc: 'Zero-fee international transfers in 50+ currencies with live exchange rates.' },
    { icon: <Eye size={22} />, title: 'Full Transparency', desc: 'Open audit logs, real-time notifications, and public signing certificate for every transaction.' },
    { icon: <Key size={22} />, title: 'Developer-First', desc: 'Robust REST API with JWT-based auth. PCI-DSS Level 1 compliant infrastructure.' },
];

const STATS = [
    { value: '₹4.2Cr+', label: 'Assets Under Management' },
    { value: '1.2M+', label: 'Active Customers' },
    { value: '99.99%', label: 'System Uptime' },
    { value: '<50ms', label: 'API Response Time' },
];

// Generate random stars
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

const STARS = generateStars(50);

export default function Home() {
    const { token } = useAuth();

    return (
        <div className="home">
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


            {/* Nebula Glow */}
            <div className="nebula nebula-1" />
            <div className="nebula nebula-2" />
            <div className="nebula nebula-3" />

            {/* Hero */}
            <section className="hero section">
                <div className="container">
                    <div className="hero-content fade-in-up">
                        <div className="hero-badge">
                            <span className="pulse-dot" />
                            System Operational · All Services Nominal
                        </div>
                        <h1 className="hero-title">
                            Banking Secured by<br />
                            <span className="hero-accent" data-text="Next-Gen Cryptography">Next-Gen Cryptography</span>
                        </h1>
                        <p className="hero-desc">
                            Global Secure Trust is India's most advanced digital bank — fortified with
                            asymmetric JWT authentication, hardware security modules, and real-time
                            threat detection. Your wealth, protected by mathematics.
                        </p>
                        <div className="hero-cta">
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
                        <div className="hero-trust">
                            <Shield size={13} /> PCI-DSS Level 1 &nbsp;·&nbsp;
                            <Lock size={13} /> RBI Licensed &nbsp;·&nbsp;
                            <Award size={13} /> ISO 27001 Certified
                        </div>
                    </div>

                    {/* Floating vault visual */}
                    <div className="hero-visual fade-in">
                        <div className="vault-preview">
                            <div className="vault-orbit orbit-1" />
                            <div className="vault-orbit orbit-2" />
                            <div className="vault-orbit orbit-3" />
                            <div className="vault-planet">
                                <Lock size={36} />
                            </div>
                            {/* Orbiting dots */}
                            <div className="orbit-dot dot-1" />
                            <div className="orbit-dot dot-2" />
                            <div className="orbit-dot dot-3" />
                            <div className="vault-status">
                                <span className="pulse-dot" />
                                <span>Vault Secured</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="stats-section">
                <div className="container">
                    <div className="stats-grid">
                        {STATS.map((s, i) => (
                            <div key={i} className="stat-card fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
                                <div className="stat-value">{s.value}</div>
                                <div className="stat-label">{s.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="features-section section">
                <div className="container">
                    <div className="section-header">
                        <h2>Enterprise-Grade Financial Infrastructure</h2>
                        <p>Built for security-conscious professionals who demand transparency and trust.</p>
                    </div>
                    <div className="features-grid">
                        {FEATURES.map((f, i) => (
                            <div key={i} className="feature-card card fade-in-up" style={{ animationDelay: `${i * 0.08}s` }}>
                                <div className="feature-icon">{f.icon}</div>
                                <h3>{f.title}</h3>
                                <p>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Banner */}
            <section className="cta-banner section">
                <div className="container">
                    <div className="cta-inner card-glass">
                        <div>
                            <h2>Ready to enter the vault?</h2>
                            <p>Create your account and experience next-generation banking security.</p>
                        </div>
                        <div className="cta-actions">
                            <Link to="/register" className="btn btn-primary btn-lg">
                                Get Started <ChevronRight size={18} />
                            </Link>
                            <a href="/api/v1/docs" target="_blank" rel="noreferrer" className="btn btn-outline btn-lg">
                                API Docs
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
