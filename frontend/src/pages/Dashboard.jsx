import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    CreditCard, TrendingUp, TrendingDown, Shield, LogOut,
    ArrowUpRight, ArrowDownLeft, Clock, Lock, Hash, Info, Activity
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axiosConfig';
import './Dashboard.css';

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency', currency: 'INR', maximumFractionDigits: 2
    }).format(amount);
}

function timeAgo(dateStr) {
    const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
}

export default function Dashboard() {
    const { logout, user, getDecodedToken } = useAuth();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [showTransfer, setShowTransfer] = useState(false);
    const [transferForm, setTransferForm] = useState({ to: '', amount: '' });
    const [transferLoading, setTransferLoading] = useState(false);
    const [transferMsg, setTransferMsg] = useState({ text: '', type: '' });
    const [modalStep, setModalStep] = useState(1);

    useEffect(() => {
        fetchDashboard();
    }, []);

    async function fetchDashboard() {
        try {
            setLoading(true);
            const res = await api.get('dashboard');
            setData(res.data);
        } catch (err) {
            if (err.response?.status === 401) {
                logout();
                navigate('/login');
            } else {
                setError('Failed to load dashboard data.');
            }
        } finally {
            setLoading(false);
        }
    }

    const handleTransfer = async (e) => {
        if (e) e.preventDefault();
        setTransferLoading(true);
        setTransferMsg({ text: '', type: '' });
        try {
            await api.post('transfer', {
                recipientAccountNumber: transferForm.to,
                amount: parseFloat(transferForm.amount)
            });
            setModalStep(3);
            setTransferMsg({ text: 'Transfer completed successfully!', type: 'success' });
            fetchDashboard();
        } catch (err) {
            const errorText = err.response?.data?.error || 'Transfer failed.';
            const detailText = err.response?.data?.detail;
            setTransferMsg({
                text: detailText ? `${errorText} ${detailText}` : errorText,
                type: 'error'
            });
        } finally {
            setTransferLoading(false);
        }
    };

    const validateDetails = () => {
        // --- HONEYPOT: XSS Attempt ---
        const xssPattern = /<script|alert\(|onerror=|onload=|<img|<svg/i;
        if (xssPattern.test(transferForm.to)) {
            setTransferMsg({
                text: "⚠️ Integrity check failed. Encryption layer 'Vortex' has flagged this XSS payload. Audit log updated.",
                type: 'error'
            });
            return;
        }

        if (!transferForm.to.match(/^GST-[A-Z0-9]{4}-\d{4}$/)) {
            setTransferMsg({ text: 'Invalid account format (GST-XXXX-XXXX)', type: 'error' });
            return;
        }

        const floatAmount = parseFloat(transferForm.amount);

        // --- HONEYPOT: Negative Transfer (Frontend) ---
        if (floatAmount < 0) {
            setTransferMsg({
                text: "🚨 Nice try, but reversed transfers are for bounty hunters. Security team notified.",
                type: 'error'
            });
            return;
        }

        if (floatAmount === 0 || isNaN(floatAmount)) {
            setTransferMsg({ text: 'Please enter a valid amount', type: 'error' });
            return;
        }
        if (floatAmount > u?.balance) {
            setTransferMsg({ text: 'Insufficient balance', type: 'error' });
            return;
        }
        setTransferMsg({ text: '', type: '' });
        setModalStep(2);
    };

    const resetTransfer = () => {
        setShowTransfer(false);
        setModalStep(1);
        setTransferForm({ to: '', amount: '' });
        setTransferMsg({ text: '', type: '' });
    };

    const handleLogout = () => { logout(); navigate('/'); };

    const decoded = getDecodedToken();

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
                <p>Loading secure dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-error">
                <Shield size={48} />
                <h2>Connection Error</h2>
                <p>{error}</p>
                <button className="btn btn-primary" onClick={fetchDashboard}>Retry</button>
            </div>
        );
    }

    const { user: u, transactions, auditLogs } = data || {};

    const filteredTransactions = (transactions || []).filter(tx =>
        tx.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const spendCategories = [
        { name: 'Housing', amount: 2500, color: '#3b82f6', percent: 65 },
        { name: 'Food', amount: 850, color: '#22c55e', percent: 22 },
        { name: 'Tech', amount: 433, color: '#f59e0b', percent: 13 },
    ];

    return (
        <div className="dashboard fade-in">
            <div className="container">
                {/* Header */}
                <div className="dash-header">
                    <div className="dash-header-left">
                        <p className="dash-greeting">Good day,</p>
                        <h1 className="dash-name">{u?.username}</h1>
                        <div className="dash-account">
                            <CreditCard size={13} /> {u?.accountNumber}
                            {u?.role === 'admin' && <span className="badge badge-admin">ADMIN</span>}
                        </div>
                    </div>
                    <div className="dash-header-actions">
                        <button className="btn btn-primary btn-sm" onClick={() => setShowTransfer(true)}>
                            <ArrowUpRight size={14} /> Transfer Funds
                        </button>

                        <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                            <LogOut size={14} /> Logout
                        </button>
                    </div>
                </div>

                {/* Main Stats Row */}
                <div className="dash-main-row">
                    <div className="balance-card">
                        <div className="balance-left">
                            <p className="balance-label">Total Balance</p>
                            <p className="balance-amount">{formatCurrency(u?.balance || 0)}</p>
                            <p className="balance-sub">Available for transactions</p>
                        </div>
                        <div className="balance-right">
                            <div className="balance-chart">
                                {[40, 60, 45, 80, 65, 90, 75].map((h, i) => (
                                    <div key={i} className="chart-bar" style={{ height: `${h}%` }} />
                                ))}
                            </div>
                            <p className="balance-trend"><TrendingUp size={14} /> +12.4% this month</p>
                        </div>
                    </div>

                    <div className="insights-card">
                        <h3>Financial Insights</h3>
                        <div className="spend-grid">
                            {spendCategories.map((c, i) => (
                                <div key={i} className="spend-item">
                                    <div className="spend-info">
                                        <span className="spend-name">{c.name}</span>
                                        <span className="spend-amt">{formatCurrency(c.amount)}</span>
                                    </div>
                                    <div className="progress-bg">
                                        <div className="progress-fill" style={{ width: `${c.percent}%`, backgroundColor: c.color }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="savings-goal">
                            <div className="goal-info">
                                <span>Savings Goal: Luxury Travel</span>
                                <span>78%</span>
                            </div>
                            <div className="progress-bg">
                                <div className="progress-fill goal-fill" style={{ width: '78%' }} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="quick-stats">
                    {[
                        { icon: <ArrowDownLeft size={18} />, label: 'Total Credits', value: formatCurrency(7500), color: 'green' },
                        { icon: <ArrowUpRight size={18} />, label: 'Total Debits', value: formatCurrency(3783.56), color: 'red' },
                        { icon: <Activity size={18} />, label: 'Transactions', value: `${transactions?.length || 0} recent`, color: 'blue' },
                        { icon: <Shield size={18} />, label: 'Security Score', value: '98/100', color: 'green' },
                    ].map((s, i) => (
                        <div key={i} className={`stat-tile stat-${s.color}`}>
                            <div className={`stat-icon-box icon-${s.color}`}>{s.icon}</div>
                            <div>
                                <p className="stat-tile-label">{s.label}</p>
                                <p className="stat-tile-value">{s.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="dash-grid">
                    <div className="dash-panel">
                        <div className="panel-header">
                            <h3><Activity size={16} /> Recent Transactions</h3>
                            <div className="search-box">
                                <input
                                    type="text"
                                    placeholder="Search transactions..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="tx-list">
                            {filteredTransactions.length > 0 ? (
                                filteredTransactions.map((tx) => (
                                    <div key={tx.id} className="tx-row">
                                        <div className={`tx-icon ${tx.type === 'credit' ? 'tx-credit' : 'tx-debit'}`}>
                                            {tx.type === 'credit' ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                                        </div>
                                        <div className="tx-info">
                                            <p className="tx-desc">{tx.description}</p>
                                            <p className="tx-time"><Clock size={11} /> {timeAgo(tx.created_at)}</p>
                                        </div>
                                        <div className={`tx-amount ${tx.type === 'credit' ? 'tx-credit-text' : 'tx-debit-text'}`}>
                                            {tx.type === 'credit' ? '+' : '-'}{formatCurrency(tx.amount)}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="tx-empty">No transactions found matching "{searchTerm}"</div>
                            )}
                        </div>
                    </div>

                    <div className="dash-panel">
                        <div className="panel-header">
                            <h3><Shield size={16} /> Security Audit Log</h3>
                            <span className="badge badge-green">Live</span>
                        </div>
                        <div className="audit-list">
                            {(auditLogs || []).map((log, i) => (
                                <div key={i} className="audit-row">
                                    <div className="audit-dot" />
                                    <div className="audit-info">
                                        <p className="audit-action">{log.action}</p>
                                        <p className="audit-meta">
                                            <span>IP: {log.ip_address || '127.0.0.1'}</span>
                                            <span>·</span>
                                            <span>{timeAgo(log.created_at)}</span>
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="jwt-panel">
                            <div className="jwt-header">
                                <Shield size={13} /> Current Session Token
                            </div>
                            <div className="jwt-row">
                                <span className="jwt-key">Algorithm</span>
                                <span className="jwt-val mono">{decoded?.header?.alg || 'RS256'}</span>
                            </div>
                            <div className="jwt-row">
                                <span className="jwt-key">Role</span>
                                <span className="jwt-val mono">{decoded?.payload?.role || 'customer'}</span>
                            </div>
                            <div className="jwt-row">
                                <span className="jwt-key">Key ID</span>
                                <span className="jwt-val mono" style={{ fontSize: '0.7rem' }}>
                                    {decoded?.header?.kid || 'N/A'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Transfer Modal */}
            {showTransfer && (
                <div className="modal-overlay">
                    <div className="modal-card fade-in-up">
                        <div className="modal-header">
                            <div className="modal-step-indicator">
                                <span className={modalStep >= 1 ? 'active' : ''}>1</span>
                                <div className="step-line" />
                                <span className={modalStep >= 2 ? 'active' : ''}>2</span>
                                <div className="step-line" />
                                <span className={modalStep >= 3 ? 'active' : ''}>3</span>
                            </div>
                            <button className="modal-close" onClick={resetTransfer}>&times;</button>
                        </div>

                        {modalStep === 1 && (
                            <div className="modal-body fade-in">
                                <h2>Transfer Funds</h2>
                                <p className="modal-subtitle">Specify the destination and amount for your secure transfer.</p>
                                {transferMsg.text && (
                                    <div className={`alert alert-${transferMsg.type}`} style={{ borderRadius: '12px', marginBottom: '1.5rem' }}>
                                        {transferMsg.text}
                                    </div>
                                )}
                                <div className="modal-form">
                                    <div className="form-group">
                                        <label>RECIPIENT ACCOUNT</label>
                                        <div className="input-with-icon">
                                            <Hash size={18} className="input-icon" />
                                            <input
                                                type="text"
                                                placeholder="GST-XXXX-XXXX"
                                                value={transferForm.to}
                                                onChange={(e) => setTransferForm({ ...transferForm, to: e.target.value.toUpperCase() })}
                                            />
                                            <span className="field-security-badge">ENCRYPTED</span>
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label>AMOUNT (INR)</label>
                                        <div className="input-with-icon">
                                            <span className="currency-symbol">₹</span>
                                            <input
                                                type="number"
                                                placeholder="0.00"
                                                min="1"
                                                step="1"
                                                value={transferForm.amount}
                                                onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="modal-actions">
                                        <button className="btn btn-ghost" onClick={resetTransfer}>
                                            Cancel Transaction
                                        </button>
                                        <button className="btn btn-primary" onClick={validateDetails}>
                                            Continue to Review
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {modalStep === 2 && (
                            <div className="modal-body fade-in">
                                <h2>Review Transfer</h2>
                                <p className="modal-subtitle">Verify details before signing the transaction.</p>
                                <div className="review-card">
                                    <div className="review-row">
                                        <span>From</span>
                                        <strong>{u?.username} ({u?.accountNumber})</strong>
                                    </div>
                                    <div className="review-divider"><ArrowDownLeft size={14} /></div>
                                    <div className="review-row">
                                        <span>To</span>
                                        <strong>Recipient ({transferForm.to})</strong>
                                    </div>
                                    <div className="review-row total">
                                        <span>Total Amount</span>
                                        <strong className="text-green">{formatCurrency(transferForm.amount)}</strong>
                                    </div>
                                </div>
                                <div className="modal-actions">
                                    <button className="btn btn-ghost" onClick={() => setModalStep(1)}>Back</button>
                                    <button className="btn btn-primary" onClick={handleTransfer} disabled={transferLoading}>
                                        {transferLoading ? 'Authorizing...' : 'Confirm & Send'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {modalStep === 3 && (
                            <div className="modal-body modal-result fade-in text-center">
                                <div className="success-icon-container">
                                    <div className="success-circle" />
                                    <Shield size={48} className="success-shield" />
                                </div>
                                <h2 className="text-green">Transfer Successful!</h2>
                                <p className="modal-subtitle">Your transaction has been processed securely.</p>

                                <div className="result-details receipt-styled">
                                    <div className="res-row">
                                        <span>Recipient Account</span>
                                        <strong className="mono">{transferForm.to}</strong>
                                    </div>
                                    <div className="res-row">
                                        <span>Amount Transferred</span>
                                        <strong className="text-green">{formatCurrency(transferForm.amount)}</strong>
                                    </div>
                                    <div className="res-divider" />
                                    <div className="res-row">
                                        <span>Reference ID</span>
                                        <span className="mono">GST-TX-{Math.random().toString(36).substr(2, 6).toUpperCase()}</span>
                                    </div>
                                    <div className="res-row">
                                        <span>Status</span>
                                        <span className="badge badge-success-outline">COMPLETED</span>
                                    </div>
                                </div>

                                <div className="modal-actions centered mt-2">
                                    <button className="btn btn-primary" onClick={resetTransfer}>Return to Dashboard</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}