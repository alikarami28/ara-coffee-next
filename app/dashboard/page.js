'use client';

import { useEffect, useState } from 'react';

export default function Dashboard() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            setUser(JSON.parse(userData));
        } else {
            window.location.href = '/';
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
    };

    if (!user) {
        return <div style={{ color: 'white', textAlign: 'center', padding: 50 }}>⏳ در حال بارگذاری...</div>;
    }

    return (
        <div style={{ color: 'white', textAlign: 'center', padding: 50 }}>
            <h1>🎉 خوش آمدید {user.username}!</h1>
            <p>نقش: {user.role === 'admin' ? '👑 مدیر' : '💼 صندوق‌دار'}</p>
            <button
                onClick={handleLogout}
                style={{
                    marginTop: 20,
                    padding: '10px 30px',
                    background: '#e74c3c',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 8,
                    cursor: 'pointer',
                    fontSize: 16,
                }}
            >
                🚪 خروج
            </button>
        </div>
    );
}
