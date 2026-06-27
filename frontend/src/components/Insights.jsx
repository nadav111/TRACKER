import React from 'react';

const SEVERITY_STYLE = {
  high:   { bg: 'rgba(248,113,113,0.08)',  border: 'var(--red)',    icon: '🔴', color: 'var(--red)' },
  medium: { bg: 'rgba(251,191,36,0.08)',   border: 'var(--yellow)', icon: '🟡', color: 'var(--yellow)' },
  low:    { bg: 'rgba(52,211,153,0.08)',   border: 'var(--green)',  icon: '🟢', color: 'var(--green)' },
};

export default function Insights({ insights, risks }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Text insights */}
      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>💡 תובנות על התיק</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {insights.map((text, i) => (
            <div key={i} style={{
              display: 'flex',
              gap: 10,
              padding: '12px 14px',
              background: 'var(--surface2)',
              borderRadius: 8,
              fontSize: 14,
              lineHeight: 1.5,
            }}>
              <span style={{ flexShrink: 0, marginTop: 1 }}>◆</span>
              <span style={{ color: 'var(--text)' }}>{text}</span>
            </div>
          ))}
        </div>
        <p style={{
          fontSize: 11,
          color: 'var(--text-muted)',
          marginTop: 14,
          padding: '8px 12px',
          background: 'rgba(255,255,255,0.03)',
          borderRadius: 6,
          lineHeight: 1.6,
        }}>
          ⚠️ האמור לעיל הוא ניתוח אינפורמטיבי בלבד ואינו מהווה המלצת השקעה.
        </p>
      </div>

      {/* Risk signals */}
      {risks.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>⚠️ סיגנלי סיכון</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {risks.map((risk, i) => {
              const s = SEVERITY_STYLE[risk.severity] || SEVERITY_STYLE.low;
              return (
                <div key={i} style={{
                  background: s.bg,
                  border: `1px solid ${s.border}`,
                  borderRadius: 8,
                  padding: '12px 14px',
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                  fontSize: 14,
                }}>
                  <span style={{ flexShrink: 0 }}>{s.icon}</span>
                  <span>{risk.message}</span>
                  <span className="badge" style={{
                    marginRight: 'auto',
                    background: s.bg,
                    color: s.color,
                    border: `1px solid ${s.border}`,
                    fontSize: 11,
                    flexShrink: 0,
                  }}>
                    {risk.severity === 'high' ? 'גבוה' : risk.severity === 'medium' ? 'בינוני' : 'נמוך'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {risks.length === 0 && (
        <div className="card" style={{
          background: 'rgba(52,211,153,0.06)',
          border: '1px solid var(--green)',
          textAlign: 'center',
          padding: '20px',
        }}>
          <p style={{ color: 'var(--green)', fontWeight: 600 }}>✅ לא זוהו סיגנלי סיכון משמעותיים</p>
        </div>
      )}
    </div>
  );
}
