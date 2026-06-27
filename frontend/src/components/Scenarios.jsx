import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function fmt(n) {
  return new Intl.NumberFormat('he-IL', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--surface2)',
      border: '1px solid var(--border)',
      borderRadius: 8,
      padding: '10px 14px',
      fontSize: 13,
      direction: 'rtl',
    }}>
      <p style={{ fontWeight: 700, marginBottom: 4 }}>{label}</p>
      <p style={{ color: 'var(--red)' }}>הפסד: ${fmt(payload[0]?.payload?.loss)}</p>
      <p style={{ color: 'var(--text-muted)' }}>שווי חדש: ${fmt(payload[0]?.payload?.newValue)}</p>
    </div>
  );
};

export default function Scenarios({ scenarios, currentValue }) {
  const chartData = scenarios.map(s => ({
    ...s,
    lossAbs: s.loss,
  }));

  return (
    <div className="card">
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>📉 תרחישי ירידה</h3>
      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>
        מה יקרה לתיק שלך בתרחישי ירידה שונים? (שווי נוכחי: ${fmt(currentValue)})
      </p>

      {/* Bar chart */}
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          <XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis hide />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
          <Bar dataKey="lossAbs" radius={[6, 6, 0, 0]}>
            {chartData.map((_, i) => (
              <Cell key={i} fill={['#f87171','#ef4444','#dc2626'][i] || '#dc2626'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Cards */}
      <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
        {scenarios.map((s, i) => (
          <div key={i} style={{
            flex: 1,
            background: 'var(--surface2)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            padding: '14px 16px',
            textAlign: 'center',
          }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{s.label}</p>
            <p style={{ fontSize: 20, fontWeight: 700, color: 'var(--red)', marginBottom: 4 }}>
              -${fmt(s.loss)}
            </p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              שווי חדש: <strong style={{ color: 'var(--text)' }}>${fmt(s.newValue)}</strong>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
