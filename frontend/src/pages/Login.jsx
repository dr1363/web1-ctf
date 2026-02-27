import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axiosConfig';
import './AuthForm.css';

export default function Login() {
    const [form, setForm] = useState({ username: '', password: '' });
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await api.post('login', form);
            login(res.data.token, res.data.user);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card fade-in-up">
                {/* Header */}
                <div className="auth-header">
                    <div className="auth-logo">
                        <Shield size={28} />
                    </div>
                    <h1>Welcome Back</h1>
                    <p>Sign in to Global Secure Trust Net Banking</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="auth-form" id="login-form">
                    {error && (
                        <div className="alert alert-error">
                            <AlertCircle size={15} /> {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label" htmlFor="login-username">Username</label>
                        <input
                            id="login-username"
                            className="form-input"
                            type="text"
                            name="username"
                            value={form.username}
                            onChange={handleChange}
                            placeholder="Enter your username"
                            autoComplete="username"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="login-password">Password</label>
                        <div className="input-pw-wrapper">
                            <input
                                id="login-password"
                                className="form-input"
                                type={showPw ? 'text' : 'password'}
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                required
                            />
                            <button
                                type="button"
                                className="pw-toggle"
                                onClick={() => setShowPw((v) => !v)}
                                tabIndex={-1}
                            >
                                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    <button
                        id="login-submit-btn"
                        className="btn btn-primary btn-lg auth-submit"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? (
                            <><span className="spinner" /> Authenticating...</>
                        ) : (
                            <><LogIn size={17} /> Sign In</>
                        )}
                    </button>
                </form>

                <hr className="divider" />

                <p className="auth-footer-text">
                    New to Global Secure Trust?{' '}
                    <Link to="/register" className="auth-link">Open a free account</Link>
                </p>

                <div className="auth-notice">
                    <Shield size={12} />
                    Secured with RS256 asymmetric JWT authentication
                </div>
            </div>
        </div>
    );
}
