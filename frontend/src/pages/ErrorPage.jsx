import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldOff, AlertTriangle, ServerCrash, Home, ArrowLeft, Shield } from 'lucide-react';
import './ErrorPage.css';

const PARTICLES = Array.from({ length: 6 });

/* ─── 404 — Not Found ─── */
export function NotFound() {
    const location = useLocation();
    const path = location.pathname;

    return (
        <div className="error-page">
            <div className="error-grid" />
            {PARTICLES.map((_, i) => <div key={i} className="error-particle" />)}

            <div className="error-container fade-in-up">
                <div className="error-icon">
                    <ShieldOff size={36} />
                </div>

                <div className="error-code">404</div>

                <h1 className="error-title">Sector Not Found</h1>
                <p className="error-description">
                    The requested resource <code>{path}</code> does not exist on this server.
                    It may have been moved, deleted, or you may have entered the wrong path.
                </p>

                <div className="error-actions">
                    <Link to="/" className="btn btn-primary btn-lg">
                        <Home size={16} /> Return Home
                    </Link>
                    <button onClick={() => window.history.back()} className="btn btn-outline btn-lg">
                        <ArrowLeft size={16} /> Go Back
                    </button>
                </div>

                <div className="error-log">
                    <div><span className="log-label">[FIREWALL]</span> Request to <code>{path}</code> — <span className="log-warn">RESOURCE NOT FOUND</span></div>
                    <div><span className="log-label">[AUDIT]</span> Event logged · Session ID: {Math.random().toString(36).substring(2, 10).toUpperCase()}</div>
                    <div><span className="log-label">[SYSTEM]</span> Verify path and try again</div>
                </div>
            </div>
        </div>
    );
}

/* ─── 403 — Forbidden / Access Denied ─── */
export function Forbidden() {
    return (
        <div className="error-page">
            <div className="error-grid" />
            {PARTICLES.map((_, i) => <div key={i} className="error-particle" />)}

            <div className="error-container fade-in-up">
                <div className="error-icon icon-warning">
                    <AlertTriangle size={36} />
                </div>

                <div className="error-code code-403">403</div>

                <h1 className="error-title">Access Denied</h1>
                <p className="error-description">
                    You do not have the required clearance to access this resource.
                    This incident has been logged and reported to the security team.
                </p>

                <div className="error-actions">
                    <Link to="/" className="btn btn-primary btn-lg">
                        <Home size={16} /> Return Home
                    </Link>
                    <Link to="/login" className="btn btn-outline btn-lg">
                        <Shield size={16} /> Sign In
                    </Link>
                </div>

                <div className="error-log">
                    <div><span className="log-label">[FIREWALL]</span> Unauthorized access attempt — <span className="log-danger">BLOCKED</span></div>
                    <div><span className="log-label">[AUDIT]</span> Incident #{Math.floor(Math.random() * 90000 + 10000)} · IP logged · Threat level: <span className="log-warn">MEDIUM</span></div>
                    <div><span className="log-label">[POLICY]</span> Requires admin role or elevated privileges</div>
                </div>
            </div>
        </div>
    );
}

/* ─── 500 — Server Error ─── */
export function ServerError() {
    return (
        <div className="error-page">
            <div className="error-grid" />
            {PARTICLES.map((_, i) => <div key={i} className="error-particle" />)}

            <div className="error-container fade-in-up">
                <div className="error-icon icon-danger">
                    <ServerCrash size={36} />
                </div>

                <div className="error-code code-500">500</div>

                <h1 className="error-title">System Malfunction</h1>
                <p className="error-description">
                    An internal server error occurred while processing your request.
                    Our engineering team has been notified. Please try again in a few moments.
                </p>

                <div className="error-actions">
                    <button onClick={() => window.location.reload()} className="btn btn-primary btn-lg">
                        <ArrowLeft size={16} /> Retry
                    </button>
                    <Link to="/" className="btn btn-outline btn-lg">
                        <Home size={16} /> Return Home
                    </Link>
                </div>

                <div className="error-log">
                    <div><span className="log-label">[SYSTEM]</span> Internal error — <span className="log-danger">SERVICE UNAVAILABLE</span></div>
                    <div><span className="log-label">[ENGINE]</span> Stack trace captured · CoreDump saved</div>
                    <div><span className="log-label">[OPS]</span> Auto-recovery initiated · ETA: ~30s</div>
                </div>
            </div>
        </div>
    );
}
