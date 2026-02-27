import React, { createContext, useContext, useState, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => localStorage.getItem('gst_token'));
    const [user, setUser] = useState(() => {
        const t = localStorage.getItem('gst_token');
        if (!t) return null;
        try { return jwtDecode(t); } catch { return null; }
    });

    const login = useCallback((newToken, userData) => {
        localStorage.setItem('gst_token', newToken);
        setToken(newToken);
        try {
            const decoded = jwtDecode(newToken);
            setUser(userData || decoded);
        } catch {
            setUser(userData);
        }
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('gst_token');
        setToken(null);
        setUser(null);
    }, []);

    const getDecodedToken = useCallback(() => {
        if (!token) return null;
        try {
            const parts = token.split('.');
            if (parts.length !== 3) return null;
            const header = JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/')));
            const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
            return { header, payload, signature: parts[2] };
        } catch {
            return null;
        }
    }, [token]);

    return (
        <AuthContext.Provider value={{ token, user, login, logout, getDecodedToken }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
