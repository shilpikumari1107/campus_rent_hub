import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

const ItemDetails = () => {
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // Booking Form State
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [bookingError, setBookingError] = useState('');
    const [bookingSuccess, setBookingSuccess] = useState('');
    const [isBooking, setIsBooking] = useState(false);
    const [newBookingId, setNewBookingId] = useState(null);

    useEffect(() => {
        const fetchItem = async () => {
            try {
                const res = await api.get(`/items/${id}`);
                setItem(res.data);
            } catch (error) {
                console.error('Error fetching item details:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchItem();
    }, [id]);

    const calculateDays = () => {
        if (!startDate || !endDate) return 0;
        const start = new Date(startDate);
        const end = new Date(endDate);
        if (end < start) return 0;
        return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        setBookingError('');
        setBookingSuccess('');
        setNewBookingId(null);

        if (!user) {
            navigate('/login');
            return;
        }

        const days = calculateDays();
        if (days <= 0) {
            setBookingError('End date must be after start date');
            return;
        }

        setIsBooking(true);
        try {
            const res = await api.post('/bookings', {
                item_id: id,
                start_date: startDate,
                end_date: endDate
            });
            const bid = res.data.bookingId;
            setNewBookingId(bid);
            setBookingSuccess(
                `Booking #${bid} created. Total: ₹${res.data.total_price}. Complete payment to confirm your rental.`
            );
            setStartDate('');
            setEndDate('');
        } catch (error) {
            setBookingError(error.response?.data?.message || 'Failed to book item');
        } finally {
            setIsBooking(false);
        }
    };

    if (loading) return <div className="text-center mt-8">Loading item details...</div>;
    if (!item) return <div className="text-center mt-8">Item not found</div>;

    const days = calculateDays();
    const estTotal = days > 0 ? (days * Number(item.daily_rate) + Number(item.deposit_amount)) : 0;

    return (
        <div className="grid grid-cols-1 fade-in-up" style={{ gap: '2rem' }}>
            <div className="grid grid-cols-2" style={{ gap: '2rem' }}>
                {/* Left Column: Image & Details */}
                <div>
                    <div className="item-detail-image-wrapper">
                        <img 
                            src={item.image_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=0B1F3A&color=fff&size=800`} 
                            alt={item.name} 
                            style={{ width: '100%', borderRadius: 'var(--radius-lg)', marginBottom: '1rem', border: '1px solid var(--color-border)', objectFit: 'cover', height: '400px' }}
                            onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=0B1F3A&color=fff&size=800`; }}
                        />
                    </div>
                    
                    <div className="card mt-4">
                        <div className="card-body">
                            <h3>Description</h3>
                            <p>{item.description || 'No description provided.'}</p>
                            
                            <h4 className="mt-4">Specifications</h4>
                            <ul style={{ listStylePosition: 'inside', color: 'var(--color-text-muted)' }}>
                                <li><strong>Category:</strong> <span className="badge badge-info">{item.category}</span></li>
                                <li><strong>Condition:</strong> <span style={{ textTransform: 'capitalize' }}>{item.condition_level}</span></li>
                                <li><strong>Owner:</strong> {item.owner_name}</li>
                                <li><strong>Status:</strong> {item.is_available ? <span style={{ color: 'var(--color-success)' }}>Available</span> : <span style={{ color: 'var(--color-danger)' }}>Unavailable</span>}</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Right Column: Pricing & Booking */}
                <div>
                    <h1>{item.name}</h1>
                    
                    <div className="card mb-4" style={{ backgroundColor: '#fafafa' }}>
                        <div className="card-body">
                            <div className="flex justify-between items-center mb-4">
                                <span style={{ fontSize: '1.2rem', color: 'var(--color-text-muted)' }}>Daily Rate:</span>
                                <span style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>₹{Number(item.daily_rate).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span style={{ color: 'var(--color-text-muted)' }}>Security Deposit:</span>
                                <span>₹{Number(item.deposit_amount).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-body">
                            <h3>Request Booking</h3>
                            
                            {bookingError && <div className="alert alert-error mt-4">{bookingError}</div>}
                            {bookingSuccess && (
                                <div className="alert alert-success mt-4">
                                    <p style={{ marginBottom: newBookingId ? '0.75rem' : 0 }}>{bookingSuccess}</p>
                                    {newBookingId && (
                                        <Link to={`/payment/${newBookingId}`} className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
                                            Go to checkout
                                        </Link>
                                    )}
                                </div>
                            )}
                            
                            <form onSubmit={handleBooking} className="mt-4">
                                <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                                    <div className="form-group">
                                        <label className="form-label">Start Date</label>
                                        <input 
                                            type="date" 
                                            className="form-control" 
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                            required
                                            min={new Date().toISOString().split('T')[0]}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">End Date</label>
                                        <input 
                                            type="date" 
                                            className="form-control" 
                                            value={endDate}
                                            onChange={(e) => setEndDate(e.target.value)}
                                            required
                                            min={startDate || new Date().toISOString().split('T')[0]}
                                        />
                                    </div>
                                </div>
                                
                                {days > 0 && (
                                    <div style={{ backgroundColor: 'var(--color-background)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                                        <div className="flex justify-between mb-2">
                                            <span>Rental ({days} days x ₹{Number(item.daily_rate).toFixed(2)})</span>
                                            <span>₹{(days * Number(item.daily_rate)).toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between mb-2">
                                            <span>Deposit (Refundable)</span>
                                            <span>₹{Number(item.deposit_amount).toFixed(2)}</span>
                                        </div>
                                        <hr style={{ borderTop: '1px solid var(--color-border)', margin: '0.5rem 0' }} />
                                        <div className="flex justify-between font-bold">
                                            <span>Estimated Total</span>
                                            <span style={{ color: 'var(--color-primary)' }}>₹{estTotal.toFixed(2)}</span>
                                        </div>
                                    </div>
                                )}
                                
                                <button 
                                    type="submit" 
                                    className="btn btn-primary w-full" 
                                    disabled={!item.is_available || isBooking || (user && user.id === item.owner_id)}
                                >
                                    {user && user.id === item.owner_id ? 'You own this item' : isBooking ? 'Processing...' : 'Book Now'}
                                </button>
                                {!user && (
                                    <p className="text-center mt-2 text-sm text-gray-500">You will be redirected to login first.</p>
                                )}
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ItemDetails;
