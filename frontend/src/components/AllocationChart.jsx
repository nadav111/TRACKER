import React, { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = [
  '#6c7bff','#34d399','#fbbf24','#f87171','#a78bfa',
  '#38bdf8','#fb923c','#e879f9','#4ade80','#f472b6',
];

function fmt(n) {
  return new Intl.NumberFormat('he-IL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div style={{
      background: 'var(--surface2)',
      border: '1px solid var(--border)',
      borderRadius: 8,
      padding: '10px 14px',
      fontSize: 13,
      direction: 'rtl',
    }}>
      <p style={{ fontWeight: 700, marginBottom: 4 }}>{d.symbol}</p>
      <p style={{ color: 'var(--text-muted)' }}>${fmt(d.value)}</p>
      <p style={{ color: 'var(--primary)', fontWeight: 600 }}>{d.pct}%</p>
    </div>
  );
};

export default function AllocationChart({ allocation }) {
  const [active, setActive] = useState(null);

  return (
    <div className="card">
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>התפלגות תיק</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={allocation}
            dataKey="value"
            nameKey="symbol"
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={110}
            paddingAngle={2}
            onMouseEnter={(_, i) => setActive(i)}
            onMouseLeave={() => setActive(null)}
          >
            {allocation.map((_, i) => (
              <Cell
                key={i}
                fill={COLORS[i % COLORS.length]}
                opacity={active === null || active === i ? 1 : 0.5}
                stroke="var(--bg)"
                strokeWidth={2}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => <span style={{ color: 'var(--text)', fontSize: 12 }}>{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Legend table */}
      <div style={{ marginTop: 16 }}>
        {allocation.map((a, i) => (
          <div key={a.symbol} style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '6px 0',
            borderBottom: i < allocation.length - 1 ? '1px solid var(--border)' : 'none',
            fontSize: 13,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i % COLORS.length] }} />
              <span style={{ fontWeight: 600 }}>{a.symbol}</span>
            </div>
            <div style={{ display: 'flex', gap: 20 }}>
              <span style={{ color: 'var(--text-muted)' }}>${fmt(a.value)}</span>
              <span style={{ fontWeight: 600, color: COLORS[i % COLORS.length], minWidth: 48, textAlign: 'right' }}>
                {a.pct}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
