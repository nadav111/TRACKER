import React, { useState } from 'react';

function fmt(n, d = 2) {
  return new Intl.NumberFormat('he-IL', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
}

const COLS = [
  { key: 'symbol',         label: 'נכס' },
  { key: 'quantity',       label: 'כמות' },
  { key: 'avgCost',        label: 'עלות ממוצעת' },
  { key: 'currentPrice',   label: 'מחיר נוכחי' },
  { key: 'marketValue',    label: 'שווי שוק' },
  { key: 'costBasis',      label: 'עלות בסיס' },
  { key: 'unrealizedPnL',  label: 'רווח/הפסד' },
  { key: 'unrealizedPnLPct', label: 'תשואה %' },
];

export default function HoldingsTable({ holdings }) {
  const [sortKey, setSortKey]   = useState('marketValue');
  const [sortDir, setSortDir]   = useState('desc');

  function toggleSort(key) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  }

  const sorted = [...holdings].sort((a, b) => {
    const av = a[sortKey], bv = b[sortKey];
    const cmp = typeof av === 'string' ? av.localeCompare(bv) : av - bv;
    return sortDir === 'asc' ? cmp : -cmp;
  });

  return (
    <div className="card" style={{ overflowX: 'auto' }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>אחזקות</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, direction: 'rtl' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)' }}>
            {COLS.map(c => (
              <th
                key={c.key}
                onClick={() => toggleSort(c.key)}
                style={{
                  padding: '10px 12px',
                  textAlign: 'right',
                  color: sortKey === c.key ? 'var(--primary)' : 'var(--text-muted)',
                  fontWeight: 600,
                  fontSize: 12,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  userSelect: 'none',
                }}
              >
                {c.label} {sortKey === c.key ? (sortDir === 'asc' ? '↑' : '↓') : ''}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((h, i) => (
            <tr
              key={h.symbol}
              style={{
                borderBottom: '1px solid var(--border)',
                background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)',
                transition: 'background 0.1s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(108,123,255,0.06)'}
              onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)'}
            >
              <td style={{ padding: '12px', fontWeight: 700 }}>
                <span style={{
                  background: 'rgba(108,123,255,0.12)',
                  color: 'var(--primary)',
                  padding: '3px 10px',
                  borderRadius: 6,
                  fontSize: 13,
                }}>
                  {h.symbol}
                </span>
              </td>
              <td style={{ padding: '12px' }}>{fmt(h.quantity, 4)}</td>
              <td style={{ padding: '12px' }}>${fmt(h.avgCost)}</td>
              <td style={{ padding: '12px' }}>${fmt(h.currentPrice)}</td>
              <td style={{ padding: '12px', fontWeight: 600 }}>${fmt(h.marketValue)}</td>
              <td style={{ padding: '12px' }}>${fmt(h.costBasis)}</td>
              <td style={{ padding: '12px', color: h.unrealizedPnL >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                {h.unrealizedPnL >= 0 ? '+' : ''}${fmt(Math.abs(h.unrealizedPnL))}
              </td>
              <td style={{ padding: '12px', color: h.unrealizedPnLPct >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                {h.unrealizedPnLPct >= 0 ? '+' : ''}{fmt(h.unrealizedPnLPct)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
