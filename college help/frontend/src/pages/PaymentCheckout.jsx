import React, { useCallback, useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

const METHODS = [
    { id: 'upi', label: 'UPI', description: 'Google Pay, PhonePe, Paytm' },
    { id: 'card', label: 'Debit / Credit card', description: 'Visa, Mastercard, RuPay' },
    { id: 'netbanking', label: 'Net banking', description: 'Your bank’s secure login' },
];

const fmt = (n) =>
    `₹${Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const PaymentCheckout = () => {
    const { bookingId } = useParams();
    const { user, loading: authLoading } = useContext(AuthContext);
    const navigate = useNavigate();

    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [method, setMethod] = useState('upi');
    const [accepted, setAccepted] = useState(false);
    const [paying, setPaying] = useState(false);
    const [payError, setPayError] = useState('');

    const fetchSummary = useCallback(async () => {
        setLoading(true);
        setError('');
        setSummary(null);
        const idNum = parseInt(bookingId, 10);
        if (!Number.isFinite(idNum)) {
            setError('Invalid booking link. Use Pay now from your dashboard.');
            setLoading(false);
            return;
        }
        try {
            const res = await api.get(`/payments/booking/${idNum}`);
            setSummary(res.data);
        } catch (err) {
            const status = err.response?.status;
            const bodyMsg = err.response?.data?.message;
            if (status === 401) {
                navigate('/login', { state: { from: `/payment/${bookingId}` } });
                return;
            }
            let msg = bodyMsg;
            if (!msg) {
                if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
                    msg =
                        'Cannot reach the server. In the backend folder run: node server.js (must listen on port 5000). Then click Retry below.';
                } else {
                    msg = 'Could not load payment details.';
                }
            }
            setError(msg);
        } finally {
            setLoading(false);
        }
    }, [bookingId, navigate]);

    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            navigate('/login', { state: { from: `/payment/${bookingId}` } });
            return;
        }
        fetchSummary();
    }, [authLoading, user, navigate, bookingId, fetchSummary]);

    const handlePay = async (e) => {
        e.preventDefault();
        setPayError('');
        if (!accepted) {
            setPayError('Please confirm the amount and terms to continue.');
            return;
        }
        setPaying(true);
        try {
            const res = await api.post('/payments', {
                booking_id: Number(bookingId),
                mode: 'full',
                payment_method: method,
            });
            if (res.data.confirmed) {
                navigate('/dashboard', { replace: true, state: { paymentOk: true } });
            } else {
                navigate('/dashboard', { replace: true });
            }
        } catch (err) {
            const body = err.response?.data?.message;
            if (!body && (err.code === 'ERR_NETWORK' || err.message === 'Network Error')) {
                setPayError('Cannot reach the server. Start the backend on port 5000 and try again.');
            } else {
                setPayError(body || 'Payment failed. Try again.');
            }
        } finally {
            setPaying(false);
        }
    };

    if (authLoading) {
        return (
            <div className="text-center mt-8">
                <div className="loading-spinner" />
                <p>Checking your session…</p>
            </div>
        );
    }

    if (!user) return null;

    if (loading) {
        return (
            <div className="text-center mt-8">
                <div className="loading-spinner" />
                <p>Loading checkout…</p>
            </div>
        );
    }

    if (error || !summary) {
        return (
            <div style={{ maxWidth: 560, margin: '0 auto' }}>
                <h2 style={{ marginTop: 0 }}>Payment portal</h2>
                <div className="alert alert-error">{error || 'Something went wrong.'}</div>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                    Checklist: (1) Backend running — <code style={{ fontSize: '0.85rem' }}>cd backend</code> then{' '}
                    <code style={{ fontSize: '0.85rem' }}>node server.js</code> (2) MySQL running (3) Logged in as the user who
                    created the booking.
                </p>
                <div className="flex gap-4 mt-4" style={{ flexWrap: 'wrap', gap: 'var(--space-md)' }}>
                    <button type="button" className="btn btn-primary" onClick={() => fetchSummary()}>
                        Retry
                    </button>
                    <Link to="/dashboard" className="btn btn-outline">
                        Back to dashboard
                    </Link>
                </div>
            </div>
        );
    }

    if (summary.isFullyPaid || summary.booking.status !== 'pending') {
        return (
            <div style={{ maxWidth: 560, margin: '0 auto' }} className="card">
                <div className="card-body">
                    <h2 style={{ marginTop: 0 }}>No payment due</h2>
                    <p style={{ color: 'var(--color-text-muted)' }}>
                        This booking is {summary.isFullyPaid ? 'already paid' : `“${summary.booking.status}”`} and does not need
                        checkout here.
                    </p>
                    <Link to="/dashboard" className="btn btn-primary">
                        Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    const { booking, days, rentalSubtotal, depositAmount, balanceRental, balanceDeposit, balanceTotal, payments } =
        summary;

    return (
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
            <h2 className="mb-4">Checkout</h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-lg)' }}>
                Simulated payment gateway for campus rentals. No real money is charged—this records a completed payment in
                your database like production would after a provider confirms success.
            </p>

            <div className="grid grid-cols-1" style={{ gap: 'var(--space-lg)' }}>
                <div className="card">
                    <div className="card-body">
                        <h3 style={{ marginTop: 0 }}>{booking.item_name}</h3>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
                            Booking #{booking.id} · {new Date(booking.start_date).toLocaleDateString()} –{' '}
                            {new Date(booking.end_date).toLocaleDateString()} ({days} day{days === 1 ? '' : 's'})
                        </p>
                        <hr style={{ margin: 'var(--space-md) 0', borderColor: 'var(--color-border)' }} />
                        <div className="flex justify-between mb-2">
                            <span>Rental subtotal</span>
                            <span>{fmt(rentalSubtotal)}</span>
                        </div>
                        <div className="flex justify-between mb-2">
                            <span>Security deposit (refundable)</span>
                            <span>{fmt(depositAmount)}</span>
                        </div>
                        <div className="flex justify-between mb-2" style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                            <span>Due now</span>
                            <span style={{ color: 'var(--color-primary)' }}>{fmt(balanceTotal)}</span>
                        </div>
                        {(balanceRental < rentalSubtotal || balanceDeposit < depositAmount) && (
                            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: 'var(--space-sm)' }}>
                                Partial payment detected: rental balance {fmt(balanceRental)}, deposit balance{' '}
                                {fmt(balanceDeposit)}.
                            </p>
                        )}
                    </div>
                </div>

                <form onSubmit={handlePay} className="card">
                    <div className="card-body">
                        <h3 style={{ marginTop: 0 }}>Payment method</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                            {METHODS.map((m) => (
                                <label
                                    key={m.id}
                                    style={{
                                        display: 'flex',
                                        gap: 'var(--space-md)',
                                        padding: 'var(--space-md)',
                                        border: `1px solid ${method === m.id ? 'var(--color-secondary)' : 'var(--color-border)'}`,
                                        borderRadius: 'var(--radius-md)',
                                        cursor: 'pointer',
                                        background: method === m.id ? 'rgba(0, 128, 128, 0.06)' : 'transparent',
                                    }}
                                >
                                    <input
                                        type="radio"
                                        name="paymethod"
                                        checked={method === m.id}
                                        onChange={() => setMethod(m.id)}
                                    />
                                    <div>
                                        <strong>{m.label}</strong>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                                            {m.description}
                                        </div>
                                    </div>
                                </label>
                            ))}
                        </div>

                        <label style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-lg)', alignItems: 'flex-start' }}>
                            <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
                            <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                                I authorise a one-time charge of <strong>{fmt(balanceTotal)}</strong> for this booking (rental +
                                deposit). I understand this demo does not connect to a real bank.
                            </span>
                        </label>

                        {payError && <div className="alert alert-error mt-4">{payError}</div>}

                        <div className="flex justify-between items-center mt-8" style={{ flexWrap: 'wrap', gap: 'var(--space-md)' }}>
                            <Link to="/dashboard" className="btn btn-outline">
                                Cancel
                            </Link>
                            <button type="submit" className="btn btn-primary" disabled={paying || balanceTotal <= 0}>
                                {paying ? 'Processing…' : `Pay ${fmt(balanceTotal)}`}
                            </button>
                        </div>
                    </div>
                </form>

                {payments.length > 0 && (
                    <div className="card">
                        <div className="card-body">
                            <h4 style={{ marginTop: 0 }}>Payment history (this booking)</h4>
                            <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--color-text-muted)' }}>
                                {payments.map((p) => (
                                    <li key={p.id}>
                                        {fmt(p.amount)} · {p.type} · {p.status}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaymentCheckout;
