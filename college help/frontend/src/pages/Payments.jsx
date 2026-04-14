import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

const Payments = () => {
    const { user, loading: authLoading } = useContext(AuthContext);
    const navigate = useNavigate();
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            navigate('/login');
            return;
        }
        (async () => {
            setLoading(true);
            try {
                const res = await api.get('/payments/my');
                setRows(res.data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        })();
    }, [user, navigate, authLoading]);

    if (authLoading) {
        return (
            <div className="text-center mt-8">
                <div className="loading-spinner" />
                <p>Loading…</p>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div>
            <h2>Payment history</h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-lg)' }}>
                Completed charges linked to your bookings.
            </p>

            {loading ? (
                <div className="text-center mt-8">
                    <div className="loading-spinner" />
                </div>
            ) : rows.length === 0 ? (
                <div className="card card-body">
                    <p>No payments yet.</p>
                    <Link to="/">Browse items</Link>
                </div>
            ) : (
                <div style={{ overflowX: 'auto' }} className="card">
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid var(--color-border)', textAlign: 'left' }}>
                                <th style={{ padding: '0.75rem' }}>Date</th>
                                <th style={{ padding: '0.75rem' }}>Item</th>
                                <th style={{ padding: '0.75rem' }}>Booking</th>
                                <th style={{ padding: '0.75rem' }}>Type</th>
                                <th style={{ padding: '0.75rem' }}>Amount</th>
                                <th style={{ padding: '0.75rem' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((r) => (
                                <tr key={r.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                    <td style={{ padding: '0.75rem', fontSize: '0.9rem' }}>
                                        {new Date(r.created_at).toLocaleString()}
                                    </td>
                                    <td style={{ padding: '0.75rem' }}>{r.item_name}</td>
                                    <td style={{ padding: '0.75rem' }}>
                                        <Link to={`/payment/${r.booking_id}`}>#{r.booking_id}</Link>
                                    </td>
                                    <td style={{ padding: '0.75rem' }}>{r.type}</td>
                                    <td style={{ padding: '0.75rem' }}>
                                        ₹{Number(r.amount).toFixed(2)}
                                    </td>
                                    <td style={{ padding: '0.75rem' }}>
                                        <span className={`badge ${r.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                                            {r.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Payments;
