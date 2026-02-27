import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Unlock, Shield, AlertTriangle, Trophy, Copy, Check, ChevronLeft, Key } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axiosConfig';
import VaultDoor from '../components/Vault/VaultDoor';
import './AdminVault.css';

export default function AdminVault() {
    const { user, getDecodedToken, logout } = useAuth();
    const navigate = useNavigate();
    const [status, setStatus] = useState('loading'); // loading | locked | unlocked | error
    const [vaultData, setVaultData] = useState(null);
    const [flagCopied, setFlagCopied] = useState(false);
    const [accessLog, setAccessLog] = useState([]);

    useEffect(() => {
        fetchVault();
    }, []);

    async function fetchVault() {
        setStatus('loading');
        try {
            const res = await api.get('vault');
            setVaultData(res.data);
            setStatus('unlocked');
        } catch (err) {
            if (err.response?.status === 403) {
                setStatus('locked');
                setAccessLog([
                    { time: new Date().toISOString(), msg: `Access DENIED — role: ${err.response.data?.yourRole || 'customer'}`, type: 'deny' },
                    { time: new Date().toISOString(), msg: 'Required role: admin', type: 'info' },
                ]);
            } else if (err.response?.status === 401) {
                logout();
                navigate('/login');
            } else {
                setStatus('error');
            }
        }
    }

    const copyFlag = () => {
        if (vaultData?.flag) {
            navigator.clipboard.writeText(vaultData.flag);
            setFlagCopied(true);
            setTimeout(() => setFlagCopied(false), 2500);
        }
    };

    const decoded = getDecodedToken();

    return (
        <div className="vault-page">
            <div className="container">
                {/* Back nav */}
                <button className="vault-back btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}>
                    <ChevronLeft size={16} /> Back to Dashboard
                </button>

                {/* Status header */}
                <div className="vault-header">
                    <div className={`vault-status-badge ${status === 'unlocked' ? 'status-open' : 'status-locked'}`}>
                        {status === 'unlocked' ? <Unlock size={14} /> : <Lock size={14} />}
                        {status === 'unlocked' ? 'VAULT UNLOCKED' : 'ACCESS RESTRICTED'}
                    </div>
                    <h1>Global Secure Trust — Admin Vault</h1>
                    <p>Maximum security zone · Authorized personnel only</p>
                </div>

                {/* Current token info */}
                <div className="vault-token-card">
                    <div className="vtc-title"><Key size={14} /> Your Current Token Claims</div>
                    <div className="vtc-claims">
                        <div className="claim-row">
                            <span className="claim-k">alg</span>
                            <span className="claim-v mono">{decoded?.header?.alg || '—'}</span>
                        </div>
                        <div className="claim-row">
                            <span className="claim-k">kid</span>
                            <span className="claim-v mono">{decoded?.header?.kid || '—'}</span>
                        </div>
                        <div className="claim-row">
                            <span className="claim-k">role</span>
                            <span className={`claim-v mono ${decoded?.payload?.role === 'admin' ? 'role-admin' : 'role-customer'}`}>
                                {decoded?.payload?.role || '—'}
                            </span>
                        </div>
                        <div className="claim-row">
                            <span className="claim-k">username</span>
                            <span className="claim-v mono">{decoded?.payload?.username || '—'}</span>
                        </div>
                    </div>
                </div>

                {/* ── LOADING ── */}
                {status === 'loading' && (
                    <div className="vault-content vault-loading">
                        <VaultDoor status="loading" />
                        <p>Verifying credentials...</p>
                        <div className="loading-dots">
                            <span /><span /><span />
                        </div>
                    </div>
                )}

                {/* ── LOCKED ── */}
                {status === 'locked' && (
                    <div className="vault-content">
                        <VaultDoor status="locked" />

                        <div className="locked-panel">
                            <div className="access-denied-header">
                                <AlertTriangle size={32} />
                                <h2>Access Denied</h2>
                                <p>Your current JWT does not have admin privileges.</p>
                            </div>

                            <div className="access-log">
                                <div className="log-title"><Shield size={13} /> Vault Access Log</div>
                                {accessLog.map((entry, i) => (
                                    <div key={i} className={`log-entry log-${entry.type}`}>
                                        <span className="log-time mono">{new Date(entry.time).toLocaleTimeString()}</span>
                                        <span className="log-msg">{entry.msg}</span>
                                    </div>
                                ))}
                            </div>

                        </div>
                    </div>
                )}

                {/* ── UNLOCKED ── */}
                {status === 'unlocked' && vaultData && (
                    <div className="vault-content unlocked-content fade-in">
                        <VaultDoor status="unlocked" spinning={true} />

                        <div className="flag-panel">
                            <div className="flag-header">
                                <Trophy size={28} className="trophy-icon" />
                                <h2>Vault Breached!</h2>
                                <p>You successfully exploited the JWT algorithm confusion vulnerability.</p>
                            </div>

                            <div className="flag-box">
                                <label className="flag-label">🚩 Capture The Flag</label>
                                <div className="flag-value">
                                    <code>{vaultData.flag}</code>
                                    <button className="btn btn-sm btn-outline" onClick={copyFlag}>
                                        {flagCopied ? <Check size={14} /> : <Copy size={14} />}
                                        {flagCopied ? 'Copied!' : 'Copy'}
                                    </button>
                                </div>
                            </div>

                            <div className="vault-contents">
                                <h3>Classified Documents</h3>
                                <div className="docs-grid">
                                    {vaultData.vaultContents?.classifiedDocuments?.map((doc) => (
                                        <div key={doc.id} className="doc-card">
                                            <div className="doc-id mono">{doc.id}</div>
                                            <div className="doc-name">{doc.name}</div>
                                            <div className={`badge ${doc.classification === 'TOP SECRET' ? 'badge-red' : doc.classification === 'CONFIDENTIAL' ? 'badge-gold' : 'badge-blue'}`}>
                                                {doc.classification}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="access-granted-meta">
                                <Shield size={14} /> Access granted to: <strong>{vaultData.accessLog?.grantedTo}</strong> ·
                                Role: <strong className="text-green">{vaultData.accessLog?.role}</strong> ·
                                {new Date(vaultData.accessLog?.timestamp).toLocaleString()}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
