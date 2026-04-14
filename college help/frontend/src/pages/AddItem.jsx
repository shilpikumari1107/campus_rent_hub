import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

const AddItem = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: 'book',
        condition_level: 'good',
        daily_rate: 0,
        deposit_amount: 0,
        image_url: ''
    });
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!user) {
            navigate('/login');
            return;
        }

        try {
            const payload = {
                ...formData,
                daily_rate: parseFloat(formData.daily_rate) || 0,
                deposit_amount: parseFloat(formData.deposit_amount) || 0
            };
            const res = await api.post('/items', payload);
            navigate(`/item/${res.data.itemId}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add item');
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2 className="mb-8">List a New Resource</h2>
            
            <div className="card">
                <div className="card-body">
                    {error && <div className="alert alert-error">{error}</div>}
                    
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Item Name</label>
                            <input 
                                type="text" 
                                className="form-control" 
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required 
                                placeholder="e.g. Data Structures and Algorithms Book"
                            />
                        </div>
                        
                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea 
                                className="form-control" 
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="4" 
                                placeholder="Describe the item, its specifications, and any important details."
                            ></textarea>
                        </div>
                        
                        <div className="form-group">
                            <label className="form-label">Image URL</label>
                            <input 
                                type="url" 
                                className="form-control" 
                                name="image_url"
                                value={formData.image_url}
                                onChange={handleChange}
                                placeholder="https://example.com/image.jpg (optional)"
                            />
                            <small style={{ color: 'var(--color-text-muted)', marginTop: '4px', display: 'block' }}>
                                Leave blank to use a stock photo chosen from your item name and category (e.g. “calculator”, “backpack”). Paste your own link to always use that image.
                            </small>
                        </div>
                        
                        <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                            <div className="form-group">
                                <label className="form-label">Category</label>
                                <select 
                                    className="form-control"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="book">Book</option>
                                    <option value="lab_equipment">Lab Equipment</option>
                                    <option value="electronics">Electronics</option>
                                    <option value="tool">Tool</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Condition</label>
                                <select 
                                    className="form-control"
                                    name="condition_level"
                                    value={formData.condition_level}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="new">Like New</option>
                                    <option value="good">Good</option>
                                    <option value="fair">Fair</option>
                                    <option value="poor">Poor</option>
                                </select>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                            <div className="form-group">
                                <label className="form-label">Daily Rental Rate (₹)</label>
                                <input 
                                    type="number" 
                                    className="form-control" 
                                    name="daily_rate"
                                    value={formData.daily_rate}
                                    onChange={handleChange}
                                    required 
                                    min="0"
                                    step="0.01"
                                />
                                <small style={{ color: 'var(--color-text-muted)', marginTop: '4px', display: 'block' }}>Set to 0 for free sharing.</small>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Security Deposit (₹)</label>
                                <input 
                                    type="number" 
                                    className="form-control" 
                                    name="deposit_amount"
                                    value={formData.deposit_amount}
                                    onChange={handleChange}
                                    required 
                                    min="0"
                                    step="0.01"
                                />
                                <small style={{ color: 'var(--color-text-muted)', marginTop: '4px', display: 'block' }}>Amount refunded when returned safely.</small>
                            </div>
                        </div>

                        <hr style={{ margin: '2rem 0', borderTop: '1px solid var(--color-border)' }} />
                        
                        <div className="flex justify-between items-center">
                            <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>Cancel</button>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? 'Saving...' : 'List Item'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddItem;
