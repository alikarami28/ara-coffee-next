'use client';

import { useState, useEffect } from 'react';
import './menu.css';

export default function MenuPage() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState('all');
    const [loading, setLoading] = useState(true);
    const [settings, setSettings] = useState({});

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [productsRes, categoriesRes, settingsRes] = await Promise.all([
                fetch('/api/products'),
                fetch('/api/categories'),
                fetch('/api/settings'),
            ]);
            const productsData = await productsRes.json();
            const categoriesData = await categoriesRes.json();
            const settingsData = await settingsRes.json();
            
            setProducts(productsData.products?.filter(p => p.isActive) || []);
            setCategories(categoriesData.categories || []);
            setSettings(settingsData || {});
        } catch (error) {
            console.error('Error loading menu:', error);
        }
        setLoading(false);
    };

    const filteredProducts = activeCategory === 'all'
        ? products
        : products.filter(p => p.categoryId === activeCategory);

    const formatPrice = (price) => {
        return price?.toLocaleString() + ' تومان';
    };

    if (loading) {
        return (
            <div className="menu-page">
                <div style={{textAlign:'center',padding:100,color:'#fff'}}>⏳ در حال بارگذاری منو...</div>
            </div>
        );
    }

    return (
        <div className="menu-page">
            {/* Hero */}
            <div className="menu-hero">
                <h1>🍽️ منوی {settings.cafeName || 'ARA Coffee'}</h1>
                <p>هر فنجان، یک تجربه ناب</p>
                <div className="divider">✦ ✦ ✦</div>
            </div>

            {/* Categories */}
            <div className="menu-categories">
                <button
                    className={`menu-cat-btn ${activeCategory === 'all' ? 'active' : ''}`}
                    onClick={() => setActiveCategory('all')}
                >
                    📋 همه
                </button>
                {categories.map(cat => (
                    <button
                        key={cat._id}
                        className={`menu-cat-btn ${activeCategory === cat._id ? 'active' : ''}`}
                        onClick={() => setActiveCategory(cat._id)}
                    >
                        {cat.icon} {cat.name}
                    </button>
                ))}
            </div>

            {/* Products */}
            <div className="menu-products">
                {filteredProducts.length === 0 ? (
                    <div style={{gridColumn:'1/-1',textAlign:'center',padding:40,color:'#888'}}>
                        محصولی یافت نشد
                    </div>
                ) : (
                    filteredProducts.map(product => {
                        const category = categories.find(c => c._id === product.categoryId);
                        return (
                            <div key={product._id} className="menu-card">
                                <div className="menu-card-image">
                                    {category?.icon || '☕'}
                                </div>
                                <div className="menu-card-body">
                                    <h3>{product.name}</h3>
                                    {product.description && <p>{product.description}</p>}
                                    <div className="menu-card-footer">
                                        <span className="menu-card-price">{formatPrice(product.price)}</span>
                                        {category && (
                                            <span className="menu-card-category">
                                                {category.icon} {category.name}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Footer */}
            <div className="menu-footer">
                <p>📍 {settings.address || 'آدرس کافه'}</p>
                <p>📞 {settings.phone || 'شماره تماس'}</p>
                <p style={{marginTop:12}}>© ۲۰۲۶ {settings.cafeName || 'ARA Coffee'} | ساخته شده با ❤️</p>
            </div>
        </div>
    );
}
