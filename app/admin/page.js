'use client';

import { useState, useEffect } from 'react';
import './admin.css';

export default function AdminPage() {
    const [user, setUser] = useState(null);
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [activeTab, setActiveTab] = useState('products');
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    
    // Form state
    const [formName, setFormName] = useState('');
    const [formPrice, setFormPrice] = useState('');
    const [formCategory, setFormCategory] = useState('');
    const [formDescription, setFormDescription] = useState('');
    const [formActive, setFormActive] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (!userData) {
            window.location.href = '/';
            return;
        }
        const parsedUser = JSON.parse(userData);
        if (parsedUser.role !== 'admin') {
            window.location.href = '/dashboard';
            return;
        }
        setUser(parsedUser);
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
            setProducts(productsData.products || []);
            setCategories(categoriesData.categories || []);
        } catch (error) {
            console.error('Error loading data:', error);
        }
        setLoading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const productData = {
            name: formName,
            price: Number(formPrice),
            categoryId: formCategory,
            description: formDescription,
            isActive: formActive,
        };

        try {
            const url = editingProduct 
                ? `/api/products/${editingProduct._id}`
                : '/api/products';
            
            const method = editingProduct ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData),
            });

            const data = await res.json();
            
            if (data.success) {
                closeModal();
                loadData();
            }
        } catch (error) {
            console.error('Error saving product:', error);
        }
    };

    const handleDelete = async (productId) => {
        if (!confirm('آیا از حذف این محصول اطمینان دارید؟')) return;
        
        try {
            await fetch(`/api/products/${productId}`, { method: 'DELETE' });
            loadData();
        } catch (error) {
            console.error('Error deleting product:', error);
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormName(product.name);
        setFormPrice(product.price);
        setFormCategory(product.categoryId);
        setFormDescription(product.description || '');
        setFormActive(product.isActive);
        setShowModal(true);
    };

    const openAddModal = () => {
        setEditingProduct(null);
        setFormName('');
        setFormPrice('');
        setFormCategory(categories[0]?._id || '');
        setFormDescription('');
        setFormActive(true);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingProduct(null);
    };

    const filteredProducts = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
    };

    if (loading) {
        return <div style={{color:'white',textAlign:'center',padding:50}}>⏳ در حال بارگذاری...</div>;
    }

    return (
        <div className="admin-container">
            {/* Header */}
            <header className="admin-header">
                <h1>⚙️ مدیریت محصولات</h1>
                <div className="header-actions">
                    <span>👤 {user?.username} (مدیر)</span>
                    <button onClick={handleLogout} className="btn-logout-header">🚪 خروج</button>
                </div>
            </header>

            {/* Tabs */}
            <div className="admin-tabs">
                <button 
                    className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
                    onClick={() => setActiveTab('products')}
                >
                    📦 محصولات ({products.length})
                </button>
                <button 
                    className={`tab-btn ${activeTab === 'categories' ? 'active' : ''}`}
                    onClick={() => setActiveTab('categories')}
                >
                    📂 دسته‌بندی‌ها ({categories.length})
                </button>
            </div>

            {/* Products Tab */}
            {activeTab === 'products' && (
                <div className="tab-content">
                    <div className="tab-header">
                        <button onClick={openAddModal} className="btn-primary">➕ افزودن محصول جدید</button>
                        <input
                            type="text"
                            placeholder="🔍 جستجوی محصول..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input"
                        />
                    </div>
                    
                    <div className="products-grid">
                        {filteredProducts.length === 0 ? (
                            <div className="empty-state">
                                <span className="empty-icon">📦</span>
                                <p>محصولی یافت نشد</p>
                            </div>
                        ) : (
                            filteredProducts.map(product => {
                                const category = categories.find(c => c._id === product.categoryId);
                                return (
                                    <div key={product._id} className={`product-card ${!product.isActive ? 'inactive' : ''}`}>
                                        <div className="product-info">
                                            <h3>{product.name}</h3>
                                            <p className="product-price">💰 {product.price?.toLocaleString()} تومان</p>
                                            <p className="product-category">📂 {category?.name || 'بدون دسته'}</p>
                                            <span className={`status-badge ${product.isActive ? 'active' : 'inactive'}`}>
                                                {product.isActive ? '✅ فعال' : '❌ غیرفعال'}
                                            </span>
                                        </div>
                                        <div className="product-actions">
                                            <button onClick={() => handleEdit(product)} className="btn-edit">✏️ ویرایش</button>
                                            <button onClick={() => handleDelete(product._id)} className="btn-delete">🗑️ حذف</button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}

            {/* Categories Tab */}
            {activeTab === 'categories' && (
                <div className="tab-content">
                    <div className="categories-grid">
                        {categories.map(category => (
                            <div key={category._id} className="category-card">
                                <span className="category-icon">{category.icon || '📂'}</span>
                                <div className="category-info">
                                    <h3>{category.name}</h3>
                                    {category.isDefault && <span className="default-badge">پیش‌فرض</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-close" onClick={closeModal}>✕</button>
                        <h2 className="modal-title">
                            {editingProduct ? '✏️ ویرایش محصول' : '➕ افزودن محصول جدید'}
                        </h2>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>📝 نام محصول *</label>
                                <input
                                    type="text"
                                    value={formName}
                                    onChange={(e) => setFormName(e.target.value)}
                                    required
                                    className="form-input"
                                    placeholder="نام محصول"
                                />
                            </div>
                            
                            <div className="form-group">
                                <label>📂 دسته‌بندی *</label>
                                <select
                                    value={formCategory}
                                    onChange={(e) => setFormCategory(e.target.value)}
                                    required
                                    className="form-input"
                                >
                                    <option value="">انتخاب کنید...</option>
                                    {categories.map(cat => (
                                        <option key={cat._id} value={cat._id}>
                                            {cat.icon || ''} {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            
                            <div className="form-group">
                                <label>💰 قیمت (تومان) *</label>
                                <input
                                    type="number"
                                    value={formPrice}
                                    onChange={(e) => setFormPrice(e.target.value)}
                                    required
                                    min="0"
                                    className="form-input"
                                    placeholder="قیمت"
                                />
                            </div>
                            
                            <div className="form-group">
                                <label>📋 توضیحات</label>
                                <textarea
                                    value={formDescription}
                                    onChange={(e) => setFormDescription(e.target.value)}
                                    className="form-input"
                                    rows="3"
                                    placeholder="توضیحات محصول..."
                                />
                            </div>
                            
                            <div className="form-group">
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={formActive}
                                        onChange={(e) => setFormActive(e.target.checked)}
                                    />
                                    {' '}✅ محصول فعال باشد
                                </label>
                            </div>
                            
                            <button type="submit" className="btn-primary btn-block">
                                💾 ذخیره محصول
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
