import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import api from '../api';
import StatCard from '../components/analytics/StatCard';
import ChartComponent from '../components/analytics/ChartComponent';

const formatCategoryLabel = (value) =>
    String(value || '')
        .split('_')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');

const IconCalendar = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
);

const IconRupee = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M6 3h12M6 8h12M9 13c0 3 2 5 6 5M9 13h6" />
    </svg>
);

const IconUsers = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
);

const IconPackage = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <path d="M3.27 6.96 12 12.01l8.73-5.05M12 22.08V12" />
    </svg>
);

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();
    const tabParam = searchParams.get('tab');
    const [activeTab, setActiveTab] = useState('activity');

    const [bookings, setBookings] = useState([]);
    const [activityLoading, setActivityLoading] = useState(true);

    const [summary, setSummary] = useState(null);
    const [topItems, setTopItems] = useState([]);
    const [userStats, setUserStats] = useState([]);
    const [analyticsLoading, setAnalyticsLoading] = useState(false);
    const [analyticsError, setAnalyticsError] = useState(null);
    const [userSort, setUserSort] = useState('bookings');

    useEffect(() => {
        if (!user) return;
        if (tabParam === 'analytics') setActiveTab('analytics');
        if (tabParam === 'activity') setActiveTab('activity');
    }, [tabParam, user]);

    const setTab = useCallback(
        (tab) => {
            setActiveTab(tab);
            const next = new URLSearchParams(searchParams);
            if (tab === 'analytics' && user) {
                next.set('tab', 'analytics');
            } else {
                next.delete('tab');
            }
            setSearchParams(next, { replace: true });
        },
        [user, searchParams, setSearchParams]
    );

    useEffect(() => {
        if (!user) {
            setActivityLoading(false);
            return;
        }
        const fetchBookings = async () => {
            setActivityLoading(true);
            try {
                const res = await api.get('/bookings/user');
                setBookings(res.data);
            } catch (error) {
                console.error('Error fetching bookings:', error);
            } finally {
                setActivityLoading(false);
            }
        };
        fetchBookings();
    }, [user, location.key]);

    const loadAnalytics = useCallback(async () => {
        setAnalyticsLoading(true);
        setAnalyticsError(null);
        try {
            const [summaryRes, topRes] = await Promise.all([
                api.get('/analytics/summary'),
                api.get('/analytics/top-items?limit=10'),
            ]);
            setSummary(summaryRes.data);
            setTopItems(topRes.data.items || []);

            try {
                const usersRes = await api.get('/analytics/user-stats');
                setUserStats(usersRes.data.users || []);
            } catch {
                setUserStats([]);
            }
        } catch (err) {
            const message = err.response?.data?.message || 'Unable to load analytics. Please try again.';
            setAnalyticsError(message);
        } finally {
            setAnalyticsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (activeTab === 'analytics' && user) {
            loadAnalytics();
        }
    }, [activeTab, user, loadAnalytics]);

    const barChartData = useMemo(
        () =>
            (topItems || []).map((item) => ({
                name:
                    item.name && item.name.length > 18
                        ? `${item.name.slice(0, 16)}…`
                        : item.name || 'Item',
                bookingCount: item.bookingCount,
                fullName: item.name,
            })),
        [topItems]
    );

    const pieChartData = useMemo(
        () =>
            (summary?.categoryBreakdown || []).map((row) => ({
                name: formatCategoryLabel(row.category),
                value: row.bookingCount,
            })),
        [summary]
    );

    const sortedUserPreview = useMemo(() => {
        const list = [...(userStats || [])];
        if (userSort === 'spending') {
            list.sort((a, b) => b.totalSpending - a.totalSpending || b.bookingCount - a.bookingCount);
        } else {
            list.sort((a, b) => b.bookingCount - a.bookingCount || b.totalSpending - a.totalSpending);
        }
        return list.slice(0, 8);
    }, [userStats, userSort]);

    const getStatusBadge = (status) => {
        switch (status) {
            case 'pending':
                return <span className="badge badge-warning">Pending</span>;
            case 'confirmed':
                return <span className="badge badge-success">Confirmed</span>;
            case 'ongoing':
                return <span className="badge badge-info">Ongoing</span>;
            case 'completed':
                return <span className="badge badge-success">Completed</span>;
            case 'cancelled':
                return <span className="badge badge-danger">Cancelled</span>;
            default:
                return <span className="badge">{status}</span>;
        }
    };

    const tabButtonStyle = (active) => ({
        padding: '0.5rem 1rem',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        background: active ? 'var(--color-primary)' : 'var(--color-surface-white)',
        color: active ? 'var(--color-surface-white)' : 'var(--color-primary)',
        fontWeight: 600,
        cursor: 'pointer',
        fontFamily: 'inherit',
        fontSize: '0.9375rem',
    });

    return (
        <div>
            <div
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 'var(--space-md)',
                    marginBottom: 'var(--space-lg)',
                }}
            >
                <h2 style={{ marginBottom: 0 }}>Dashboard</h2>
                {user && (
                    <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                        <button type="button" style={tabButtonStyle(activeTab === 'activity')} onClick={() => setTab('activity')}>
                            My activity
                        </button>
                        <button
                            type="button"
                            style={tabButtonStyle(activeTab === 'analytics')}
                            onClick={() => setTab('analytics')}
                        >
                            Insights &amp; charts
                        </button>
                    </div>
                )}
            </div>

            {activeTab === 'activity' && (
                <>
                    <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-lg)' }}>
                        Welcome back, <strong>{user?.name}</strong>.
                    </p>

                    {location.state?.paymentOk && (
                        <div className="alert alert-success mb-4" style={{ marginBottom: 'var(--space-md)' }}>
                            Payment received. Your booking is confirmed. You can view details under Payments.
                        </div>
                    )}

                    {activityLoading ? (
                        <div className="text-center mt-8">
                            <div className="loading-spinner" />
                            <p>Loading your dashboard…</p>
                        </div>
                    ) : (
                        <div className="card">
                            <div className="card-body">
                                <h3>Your borrowing history</h3>
                                {bookings.length === 0 ? (
                                    <p>
                                        You haven&apos;t borrowed any items yet. <Link to="/">Browse items</Link>
                                    </p>
                                ) : (
                                    <div style={{ overflowX: 'auto' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                                            <thead>
                                                <tr style={{ borderBottom: '2px solid var(--color-border)', textAlign: 'left' }}>
                                                    <th style={{ padding: '0.75rem' }}>Item</th>
                                                    <th style={{ padding: '0.75rem' }}>Dates</th>
                                                    <th style={{ padding: '0.75rem' }}>Total price</th>
                                                    <th style={{ padding: '0.75rem' }}>Status</th>
                                                    <th style={{ padding: '0.75rem' }}>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {bookings.map((booking) => (
                                                    <tr key={booking.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                                        <td style={{ padding: '0.75rem' }}>
                                                            <strong>{booking.item_name}</strong>
                                                            <br />
                                                            <small style={{ color: 'var(--color-text-muted)' }}>
                                                                {String(booking.item_category || '').replace('_', ' ')}
                                                            </small>
                                                        </td>
                                                        <td style={{ padding: '0.75rem' }}>
                                                            {new Date(booking.start_date).toLocaleDateString()} –{' '}
                                                            <br />
                                                            {new Date(booking.end_date).toLocaleDateString()}
                                                        </td>
                                                        <td style={{ padding: '0.75rem' }}>₹{Number(booking.total_price).toFixed(2)}</td>
                                                        <td style={{ padding: '0.75rem' }}>{getStatusBadge(booking.status)}</td>
                                                        <td style={{ padding: '0.75rem' }}>
                                                            {booking.status === 'pending' && (
                                                                <Link
                                                                    to={`/payment/${booking.id}`}
                                                                    className="btn btn-secondary btn-sm"
                                                                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.85rem', display: 'inline-block' }}
                                                                >
                                                                    Pay now
                                                                </Link>
                                                            )}
                                                            {booking.status === 'completed' && (
                                                                <button
                                                                    className="btn btn-outline btn-sm"
                                                                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.85rem' }}
                                                                    type="button"
                                                                >
                                                                    Leave review
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </>
            )}

            {activeTab === 'analytics' && user && (
                <div>
                    <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-lg)', maxWidth: 640 }}>
                        Live metrics for the campus catalog: bookings, revenue from completed payments, catalog size, and usage
                        trends, including per-user activity below.
                    </p>

                    {analyticsError && (
                        <div className="alert alert-error" style={{ marginBottom: 'var(--space-lg)' }}>
                            {analyticsError}
                            <button
                                type="button"
                                className="btn btn-outline"
                                style={{ marginLeft: 'var(--space-md)', padding: '0.35rem 0.75rem', fontSize: '0.875rem' }}
                                onClick={loadAnalytics}
                            >
                                Retry
                            </button>
                        </div>
                    )}

                    {analyticsLoading && !summary ? (
                        <div className="text-center mt-8">
                            <div className="loading-spinner" />
                            <p>Loading analytics…</p>
                        </div>
                    ) : (
                        <>
                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                                    gap: 'var(--space-md)',
                                    marginBottom: 'var(--space-xl)',
                                }}
                            >
                                <StatCard
                                    title="Total bookings"
                                    value={summary ? summary.totalBookings.toLocaleString() : '—'}
                                    hint="All booking records"
                                    icon={<IconCalendar />}
                                />
                                <StatCard
                                    title="Total revenue"
                                    value={summary ? `₹${Number(summary.totalRevenue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'}
                                    hint="Sum of completed payments"
                                    icon={<IconRupee />}
                                />
                                <StatCard
                                    title="Total users"
                                    value={summary ? summary.totalUsers.toLocaleString() : '—'}
                                    hint="Registered accounts"
                                    icon={<IconUsers />}
                                />
                                <StatCard
                                    title="Total items"
                                    value={summary ? summary.totalItems.toLocaleString() : '—'}
                                    hint="Listed resources"
                                    icon={<IconPackage />}
                                />
                            </div>

                            <div className="grid grid-cols-1" style={{ marginBottom: 'var(--space-xl)' }}>
                                <div className="card">
                                    <div className="card-body">
                                        <h3 style={{ marginTop: 0 }}>Top rented items</h3>
                                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: '-0.5rem' }}>
                                            Ranked by completed bookings (top 5).
                                        </p>
                                        {!topItems.length ? (
                                            <p style={{ color: 'var(--color-text-muted)' }}>No completed rentals yet.</p>
                                        ) : (
                                            <ol style={{ margin: 0, paddingLeft: '1.25rem', lineHeight: 1.8 }}>
                                                {topItems.slice(0, 5).map((item) => (
                                                    <li key={item.id}>
                                                        <strong>{item.name}</strong>
                                                        <span style={{ color: 'var(--color-text-muted)' }}>
                                                            {' '}
                                                            — {item.bookingCount} booking{item.bookingCount === 1 ? '' : 's'}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ol>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
                                    gap: 'var(--space-lg)',
                                    marginBottom: 'var(--space-xl)',
                                }}
                            >
                                <ChartComponent
                                    variant="bar"
                                    title="Bookings per item (completed)"
                                    data={barChartData}
                                    dataKey="bookingCount"
                                    nameKey="name"
                                    emptyMessage="Complete a few rentals to see item-level demand."
                                />
                                <ChartComponent
                                    variant="pie"
                                    title="Category mix (completed bookings)"
                                    data={pieChartData}
                                    dataKey="value"
                                    nameKey="name"
                                    emptyMessage="No completed bookings by category yet."
                                />
                            </div>

                            <div className="card">
                                <div className="card-body">
                                    <div
                                        style={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: 'var(--space-md)',
                                            marginBottom: 'var(--space-md)',
                                        }}
                                    >
                                        <div>
                                            <h3 style={{ margin: 0 }}>User insights</h3>
                                            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', margin: '0.25rem 0 0' }}>
                                                Bookings per borrower and total completed spend.
                                            </p>
                                        </div>
                                        <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Sort by</span>
                                            <select
                                                className="form-control"
                                                style={{ width: 'auto', minWidth: 160 }}
                                                value={userSort}
                                                onChange={(e) => setUserSort(e.target.value)}
                                            >
                                                <option value="bookings">Bookings</option>
                                                <option value="spending">Spending</option>
                                            </select>
                                        </div>
                                    </div>
                                    {!userStats.length ? (
                                        <p style={{ color: 'var(--color-text-muted)' }}>No user statistics loaded yet.</p>
                                    ) : (
                                        <div style={{ overflowX: 'auto' }}>
                                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                                <thead>
                                                    <tr style={{ borderBottom: '2px solid var(--color-border)', textAlign: 'left' }}>
                                                        <th style={{ padding: '0.75rem' }}>User</th>
                                                        <th style={{ padding: '0.75rem' }}>Email</th>
                                                        <th style={{ padding: '0.75rem' }}>Bookings</th>
                                                        <th style={{ padding: '0.75rem' }}>Total spend</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {sortedUserPreview.map((u) => (
                                                        <tr key={u.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                                            <td style={{ padding: '0.75rem' }}>
                                                                <strong>{u.name}</strong>
                                                            </td>
                                                            <td style={{ padding: '0.75rem', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                                                                {u.email}
                                                            </td>
                                                            <td style={{ padding: '0.75rem' }}>{u.bookingCount}</td>
                                                            <td style={{ padding: '0.75rem' }}>
                                                                ₹{Number(u.totalSpending).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginTop: 'var(--space-md)' }}>
                                                Showing top {sortedUserPreview.length} of {userStats.length} users by selected sort.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default Dashboard;
