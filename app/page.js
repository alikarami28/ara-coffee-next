'use client';

import { useState } from 'react';

export default function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        
        if (!username || !password) {
            setError('لطفاً نام کاربری و رمز عبور را وارد کنید');
            return;
        }

        setLoading(true);

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });

            const data = await res.json();

            if (data.success) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                window.location.href = '/dashboard';
            } else {
                setError(data.message || 'خطا در ورود');
            }
        } catch (err) {
            setError('خطا در اتصال به سرور');
        }

        setLoading(false);
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-logo">☕</div>
                <h1 className="login-title">ARA Coffee</h1>
                <p className="login-subtitle">سیستم صندوق فروشگاهی و حسابداری</p>
                
                <form onSubmit={handleLogin} autoComplete="off">
                    <div className="form-group">
                        <label htmlFor="username">👤 نام کاربری</label>
                        <input
                            type="text"
                            id="username"
                            className="form-input"
                            placeholder="نام کاربری"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            autoComplete="off"
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="password">🔒 رمز عبور</label>
                        <div className="password-wrapper">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                id="password"
                                className="form-input"
                                placeholder="رمز عبور"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                autoComplete="off"
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? '🙈' : '👁️'}
                            </button>
                        </div>
                    </div>
                    
                    <button type="submit" className="btn-login" disabled={loading}>
                        {loading ? '⏳ در حال ورود...' : 'ورود به سیستم'}
                    </button>
                    
                    {error && <div className="error-message show">{error}</div>}
                </form>
            </div>
        </div>
    );
}
