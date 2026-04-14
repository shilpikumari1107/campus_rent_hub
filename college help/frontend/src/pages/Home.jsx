import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const Home = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterCategory, setFilterCategory] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchItems();
    }, [filterCategory]);

    const fetchItems = async () => {
        setLoading(true);
        try {
            let url = '/items';
            const params = new URLSearchParams();
            if (filterCategory) params.append('category', filterCategory);
            if (searchQuery) params.append('search', searchQuery);
            
            if (params.toString()) {
                url += `?${params.toString()}`;
            }

            const res = await api.get(url);
            setItems(res.data);
        } catch (error) {
            console.error('Failed to fetch items', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchItems();
    };

    return (
        <div style={{ marginTop: '-2rem' }}>
            <div className="hero-section">
                <h1 className="hero-title fade-in-up" style={{ animationDelay: '0s' }}>
                    Share More.<br/>Spend Less.
                </h1>
                <p className="hero-subtitle fade-in-up" style={{ animationDelay: '0.1s' }}>
                    Discover books, electronics, and lab equipment shared by your peers.
                    A premium campus resource platform built for you.
                </p>
                
                <form className="search-container fade-in-up" onSubmit={handleSearch} style={{ animationDelay: '0.2s' }}>
                    <input 
                        type="text" 
                        placeholder="Search for an item..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <select 
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                    >
                        <option value="">All Categories</option>
                        <option value="book">Books</option>
                        <option value="lab_equipment">Lab Equip</option>
                        <option value="electronics">Electronics</option>
                        <option value="tool">Tools</option>
                        <option value="other">Other</option>
                    </select>
                    <button type="submit">Explore</button>
                </form>
            </div>

            <div style={{ padding: '0 2rem' }}>
                <h2 style={{ marginBottom: '2rem', fontSize: '2rem', fontWeight: '700' }}>Available Items</h2>

                {loading ? (
                    <div className="text-center mt-8 p-8 fade-in-up">
                        <div className="loading-spinner"></div>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.2rem' }}>Loading premium resources...</p>
                    </div>
                ) : items.length === 0 ? (
                    <div className="text-center mt-8 p-8 card fade-in-up">
                        <h3 style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>No items found</h3>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem' }}>Try adjusting your search filters or browse other categories.</p>
                        <button className="btn btn-secondary mt-4" onClick={() => { setSearchQuery(''); setFilterCategory(''); }}>View All</button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 grid-cols-3">
                        {items.map((item, index) => (
                            <Link 
                                to={`/item/${item.id}`} 
                                className="card item-card-hover fade-in-up" 
                                key={item.id}
                                style={{ animationDelay: `${index * 0.05}s`, textDecoration: 'none', color: 'inherit' }}
                            >
                                <div className="card-image-wrapper">
                                    <img 
                                        src={item.image_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=random&color=fff&size=400`} 
                                        alt={item.name} 
                                        className="card-img-top"
                                        onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=random&color=fff&size=400`; }}
                                    />
                                </div>
                                <div className="card-body">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <h3 className="card-title" style={{ fontSize: '1.25rem' }}>{item.name}</h3>
                                    </div>
                                    <div style={{ marginBottom: '0.75rem' }}>
                                        <span className="badge badge-info">{item.category.replace('_', ' ')}</span>
                                    </div>
                                    <p className="card-text" style={{ 
                                        display: '-webkit-box', 
                                        WebkitLineClamp: 2, 
                                        WebkitBoxOrient: 'vertical', 
                                        overflow: 'hidden',
                                        fontSize: '0.95rem'
                                    }}>
                                        {item.description || 'No description provided.'}
                                    </p>
                                    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                                        <div>
                                            <span style={{ fontWeight: '700', color: 'var(--color-text-main)', fontSize: '1.5rem', letterSpacing: '-0.02em' }}>
                                                ₹{Number(item.daily_rate).toFixed(0)}
                                            </span>
                                            <span style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', fontWeight: '500' }}> / day</span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;
