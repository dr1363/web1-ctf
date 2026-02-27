import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, UserPlus, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../api/axiosConfig';
import './AuthForm.css';

export default function Register() {
    const [form, setForm] = useState({ username: '', password: '', confirm: '' });
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password !== form.confirm) {
            return setError('Passwords do not match.');
        }
        setLoading(true);
        setError('');
        try {
            await api.post('register', { username: form.username, password: form.password });
            setSuccess('Account created! Redirecting to login...');
            setTimeout(() => navigate('/login'), 1500);
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card fade-in-up">
                <div className="auth-header">
                    <div className="auth-logo">
                        <Shield size={28} />
                    </div>
                    <h1>Open an Account</h1>
                    <p>Join Global Secure Trust — Secure banking in 60 seconds</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form" id="register-form">
                    {error && <div className="alert alert-error"><AlertCircle size={15} /> {error}</div>}
                    {success && <div className="alert alert-success"><CheckCircle size={15} /> {success}</div>}

                    <div className="form-group">
                        <label className="form-label" htmlFor="reg-username">Username</label>
                        <input
                            id="reg-username"
                            className="form-input"
                            type="text"
                            name="username"
                            value={form.username}
                            onChange={handleChange}
                            placeholder="Choose a username (3–20 chars)"
                            minLength={3}
                            maxLength={20}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="reg-password">Password</label>
                        <div className="input-pw-wrapper">
                            <input
                                id="reg-password"
                                className="form-input"
                                type={showPw ? 'text' : 'password'}
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Minimum 6 characters"
                                minLength={6}
                                required
                            />
                            <button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)} tabIndex={-1}>
                                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="reg-confirm">Confirm Password</label>
                        <input
                            id="reg-confirm"
                            className="form-input"
                            type={showPw ? 'text' : 'password'}
                            name="confirm"
                            value={form.confirm}
                            onChange={handleChange}
                            placeholder="Repeat your password"
                            required
                        />
                    </div>

                    <button
                        id="register-submit-btn"
                        className="btn btn-primary btn-lg auth-submit"
                        type="submit"
                        disabled={loading || !!success}
                    >
                        {loading ? <><span className="spinner" /> Creating Account...</> : <><UserPlus size={17} /> Create Account</>}
                    </button>
                </form>

                <hr className="divider" />
                <p className="auth-footer-text">
                    Already have an account? <Link to="/login" className="auth-link">Sign In</Link>
                </p>

                <div className="auth-notice">
                    <Shield size={12} />
                    256-bit encrypted · Zero-knowledge architecture · RBI Licensed
                </div>
            </div>
        </div>
    );
}
