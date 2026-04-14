import React from 'react';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend,
} from 'recharts';

const CHART_COLORS = ['#0B1F3A', '#1e4976', '#2a6ea5', '#008080', '#5c7a8a', '#94a3b8'];

const ChartComponent = ({ variant, title, data, dataKey, nameKey, emptyMessage }) => {
    const isEmpty = !data || data.length === 0;

    return (
        <div
            className="analytics-chart-card"
            style={{
                background: 'var(--color-surface-white)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-lg)',
                boxShadow: 'var(--shadow-sm)',
            }}
        >
            <h3 style={{ marginTop: 0, marginBottom: 'var(--space-md)', fontSize: '1.125rem' }}>{title}</h3>
            {isEmpty ? (
                <p style={{ color: 'var(--color-text-muted)', margin: 0, padding: '2rem 0', textAlign: 'center' }}>
                    {emptyMessage || 'No data available yet.'}
                </p>
            ) : (
                <div style={{ width: '100%', height: 320 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        {variant === 'bar' ? (
                            <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                                <XAxis
                                    dataKey={nameKey}
                                    tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                                    axisLine={{ stroke: 'var(--color-border)' }}
                                    tickLine={false}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--color-border)',
                                        boxShadow: 'var(--shadow-md)',
                                    }}
                                    labelStyle={{ color: 'var(--color-primary)', fontWeight: 600 }}
                                />
                                <Bar dataKey={dataKey} fill="#0B1F3A" radius={[4, 4, 0, 0]} name="Bookings" />
                            </BarChart>
                        ) : (
                            <PieChart>
                                <Pie
                                    data={data}
                                    dataKey={dataKey}
                                    nameKey={nameKey}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={56}
                                    outerRadius={96}
                                    paddingAngle={2}
                                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                                >
                                    {data.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--color-border)',
                                        boxShadow: 'var(--shadow-md)',
                                    }}
                                />
                                <Legend />
                            </PieChart>
                        )}
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
};

export default ChartComponent;
