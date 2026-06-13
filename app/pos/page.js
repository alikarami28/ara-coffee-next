'use client';

import { useState, useEffect, useCallback } from 'react';
import './pos.css';

export default function POSPage() {
    const [user, setUser] = useState(null);
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [cart, setCart] = useState([]);
    const [activeCategory, setActiveCategory] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [discountPercent, setDiscountPercent] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (!userData) {
            window.location.href = '/';
            return;
        }
        setUser(JSON.parse(userData));
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [productsRes, categoriesRes] = await Promise.all([
                fetch('/api/products'),
                fetch('/api/categories'),
            ]);
            const productsData = await productsRes.json();
            const categoriesData = await categoriesRes.json();
            setProducts(productsData.products?.filter(p => p.isActive) || []);
            setCategories(categoriesData.categories || []);
        } catch (error) {
            console.error('Error loading data:', error);
        }
        setLoading(false);
    };

    const addToCart = (product) => {
        setCart(prev => {
            const existing = prev.find(item => item._id === product._id);
            if (existing) {
                return prev.map(item =>
                    item._id === product._id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prev, { ...product, quantity: 1 }];
        });
    };

    const updateQuantity = (productId, delta) => {
        setCart(prev => {
            return prev.map(item => {
                if (item._id === productId) {
                    const newQty = item.quantity + delta;
                    return newQty > 0 ? { ...item, quantity: newQty } : null;
                }
                return item;
            }).filter(Boolean);
        });
    };

    const removeFromCart = (productId) => {
        setCart(prev => prev.filter(item => item._id !== productId));
    };

    const clearCart = () => {
        setCart([]);
        setDiscountPercent('');
    };

    const applyDiscount = () => {
        // Just refresh to trigger recalculation
        setCart([...cart]);
    };

    const removeDiscount = () => {
        setDiscountPercent('');
    };

    const calculateTotals = useCallback(() => {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const discount = discountPercent ? (subtotal * Number(discountPercent)) / 100 : 0;
        const afterDiscount = subtotal - discount;
        const tax = Math.round(subtotal * 0.1);
        const total = afterDiscount + tax;

        return { subtotal, discount, afterDiscount, tax, total };
    }, [cart, discountPercent]);

    const handleCheckout = async () => {
        if (cart.length === 0) return;

        const totals = calculateTotals();

        const orderData = {
            items: cart.map(item => ({
                productId: item._id,
                productName: item.name,
                unitPrice: item.price,
                quantity: item.quantity,
                totalPrice: item.price * item.quantity,
            })),
            subtotal: totals.subtotal,
            taxRate: 10,
            taxAmount: totals.tax,
            discountPercent: Number(discountPercent) || 0,
            discountAmount: totals.discount,
            finalAmount: totals.total,
            paymentMethod,
        };

        try {
            const res = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData),
            });
            const data = await res.json();
            if (data.success) {
                alert(`✅ سفارش ثبت شد!\nشماره فاکتور: ${data.order.invoiceNumber}`);
                clearCart();
            }
        } catch (error) {
            alert('خطا در ثبت سفارش');
        }
    };

    const filteredProducts = products.filter(p => {
        const matchCategory = activeCategory === 'all' || p.categoryId === activeCategory;
        const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
        return matchCategory && matchSearch;
    });

    const totals = calculateTotals();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
    };

    if (loading) {
        return <div style={{color:'white',textAlign:'center',padding:50}}>⏳ در حال بارگذاری...</div>;
    }

    return (
        <div className="pos-container">
            {/* Products Section */}
            <div className="products-section">
                <div className="pos-header">
                    <h1>☕ ARA Coffee - صندوق فروش</h1>
                    <div className="header-actions">
                        <span>👤 {user?.username}</span>
                        <button onClick={handleLogout} className="btn-logout">🚪 خروج</button>
                    </div>
                </div>

                <div className="search-box">
                    <input
                        type="text"
                        placeholder="🔍 جستجوی محصول..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="category-tabs">
                    <button
                        className={`cat-tab ${activeCategory === 'all' ? 'active' : ''}`}
                        onClick={() => setActiveCategory('all')}
                    >
                        📋 همه
                    </button>
                    {categories.map(cat => (
                        <button
                            key={cat._id}
                            className={`cat-tab ${activeCategory === cat._id ? 'active' : ''}`}
                            onClick={() => setActiveCategory(cat._id)}
                        >
                            {cat.icon} {cat.name}
                        </button>
                    ))}
                </div>

                <div className="products-grid">
                    {filteredProducts.map(product => (
                        <div
                            key={product._id}
                            className="product-card"
                            onClick={() => addToCart(product)}
                        >
                            <div className="product-name">{product.name}</div>
                            <div className="product-price">💰 {product.price?.toLocaleString()} تومان</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Cart Section */}
            <div className="cart-section">
                <div className="cart-header">
                    <h2>🛒 سبد خرید</h2>
                    <button onClick={clearCart} className="btn-clear">🗑️ خالی کردن</button>
                </div>

                <div className="cart-items">
                    {cart.length === 0 ? (
                        <div className="empty-cart">سبد خرید خالی است</div>
                    ) : (
                        cart.map(item => (
                            <div key={item._id} className="cart-item">
                                <div className="item-name">{item.name}</div>
                                <div className="item-quantity">
                                    <button className="qty-btn" onClick={() => updateQuantity(item._id, -1)}>−</button>
                                    <span className="qty-value">{item.quantity}</span>
                                    <button className="qty-btn" onClick={() => updateQuantity(item._id, 1)}>+</button>
                                </div>
                                <div className="item-price">
                                    {(item.price * item.quantity).toLocaleString()} تومان
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {cart.length > 0 && (
                    <div className="cart-footer">
                        <div className="discount-section">
                            <span>🏷️ تخفیف: </span>
                            <input
                                type="number"
                                placeholder="%"
                                value={discountPercent}
                                onChange={(e) => setDiscountPercent(e.target.value)}
                                min="0"
                                max="100"
                            />
                            <span>% </span>
                            <button onClick={applyDiscount} className="btn-sm btn-discount">اعمال</button>
                            <button onClick={removeDiscount} className="btn-sm btn-remove-discount">✕ حذف</button>
                        </div>

                        <div className="cart-summary">
                            <div className="summary-row">
                                <span>💰 جمع اقلام:</span>
                                <span>{totals.subtotal.toLocaleString()} تومان</span>
                            </div>
                            {totals.discount > 0 && (
                                <div className="summary-row" style={{ color: '#e74c3c' }}>
                                    <span>🏷️ تخفیف:</span>
                                    <span>-{totals.discount.toLocaleString()} تومان</span>
                                </div>
                            )}
                            <div className="summary-row">
                                <span>🧾 مالیات (۱۰٪):</span>
                                <span>{totals.tax.toLocaleString()} تومان</span>
                            </div>
                            <div className="summary-row total">
                                <span>💳 مبلغ نهایی:</span>
                                <span>{totals.total.toLocaleString()} تومان</span>
                            </div>
                        </div>

                        <div className="payment-methods">
                            <button
                                className={`payment-btn ${paymentMethod === 'Cash' ? 'active' : ''}`}
                                onClick={() => setPaymentMethod('Cash')}
                            >
                                💵 نقدی
                            </button>
                            <button
                                className={`payment-btn ${paymentMethod === 'Card' ? 'active' : ''}`}
                                onClick={() => setPaymentMethod('Card')}
                            >
                                💳 کارت
                            </button>
                        </div>

                        <button className="btn-checkout" onClick={handleCheckout}>
                            💳 پرداخت و ثبت سفارش
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
