import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Shield, LogOut, LayoutDashboard, Lock, Menu, X, ChevronRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import './Navbar.css';

export default function Navbar() {
    const { token, user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
        setMenuOpen(false);
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar">
            <div className="navbar-inner container">
                {/* Logo */}
                <Link to="/" className="navbar-brand" onClick={() => setMenuOpen(false)}>
                    <div className="brand-icon">
                        <Shield size={20} />
                    </div>
                    <div className="brand-text">
                        <span className="brand-name">Global Secure Trust</span>
                        <span className="brand-tag">Digital Banking</span>
                    </div>
                </Link>

                {/* Desktop Nav */}
                <div className="navbar-links">
                    {token ? (
                        <>
                            <Link
                                to="/dashboard"
                                className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
                            >
                                <LayoutDashboard size={15} />
                                Dashboard
                            </Link>

                            <div className="nav-user">
                                <div className="user-avatar">{user?.username?.[0]?.toUpperCase() || 'U'}</div>
                                <span className="user-name">{user?.username}</span>
                                {user?.role === 'admin' && <span className="badge badge-gold">ADMIN</span>}
                            </div>
                            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                                <LogOut size={15} />
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/about" className={`nav-link ${isActive('/about') ? 'active' : ''}`}>
                                About
                            </Link>
                            <Link to="/login" className={`nav-link ${isActive('/login') ? 'active' : ''}`}>
                                Sign In
                            </Link>
                            <Link to="/register" className="btn btn-primary btn-sm">
                                Open Account <ChevronRight size={14} />
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Toggle */}
                <button className="navbar-toggle" onClick={() => setMenuOpen(!menuOpen)}>
                    {menuOpen ? <X size={22} /> : <Menu size={22} />}
                </button>
            </div>

            {/* Mobile Menu */}
            {menuOpen && (
                <div className="navbar-mobile">
                    {token ? (
                        <>
                            <Link to="/dashboard" className="mobile-link" onClick={() => setMenuOpen(false)}>
                                <LayoutDashboard size={16} /> Dashboard
                            </Link>

                            <button className="mobile-link mobile-logout" onClick={handleLogout}>
                                <LogOut size={16} /> Logout ({user?.username})
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/about" className="mobile-link" onClick={() => setMenuOpen(false)}>About</Link>
                            <Link to="/login" className="mobile-link" onClick={() => setMenuOpen(false)}>Sign In</Link>
                            <Link to="/register" className="mobile-link" onClick={() => setMenuOpen(false)}>Open Account</Link>
                        </>
                    )}
                </div>
            )}
        </nav>
    );
}
