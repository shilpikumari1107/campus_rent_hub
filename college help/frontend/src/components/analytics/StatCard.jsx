import React from 'react';

const StatCard = ({ title, value, hint, icon }) => {
    return (
        <div
            className="analytics-stat-card"
            style={{
                background: 'var(--color-surface-white)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-lg)',
                boxShadow: 'var(--shadow-sm)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-sm)',
                minHeight: '120px',
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span
                    style={{
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        color: 'var(--color-text-muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                    }}
                >
                    {title}
                </span>
                {icon && (
                    <span
                        style={{
                            color: 'var(--color-secondary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 40,
                            height: 40,
                            borderRadius: 'var(--radius-md)',
                            background: 'rgba(0, 128, 128, 0.08)',
                        }}
                        aria-hidden
                    >
                        {icon}
                    </span>
                )}
            </div>
            <div
                style={{
                    fontSize: '1.75rem',
                    fontWeight: 700,
                    color: 'var(--color-primary)',
                    lineHeight: 1.2,
                }}
            >
                {value}
            </div>
            {hint ? (
                <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>{hint}</p>
            ) : null}
        </div>
    );
};

export default StatCard;
