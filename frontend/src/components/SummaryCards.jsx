import React from 'react';

function fmt(n, decimals = 2) {
  return new Intl.NumberFormat('he-IL', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
}

function StatCard({ label, value, sub, valueColor }) {
  return (
    <div className="card" style={{ flex: 1, minWidth: 180 }}>
      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 500 }}>{label}</p>
      <p style={{ fontSize: 28, fontWeight: 700, color: valueColor || 'var(--text)', letterSpacing: '-1px' }}>
        {value}
      </p>
      {sub && <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>{sub}</p>}
    </div>
  );
}

export default function SummaryCards({ summary }) {
  const { totalMarketValue, totalCostBasis, totalUnrealizedPnL, totalReturnPct, numberOfHoldings, numberOfTransactions } = summary;
  const pnlColor = totalUnrealizedPnL >= 0 ? 'var(--green)' : 'var(--red)';

  return (
    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
      <StatCard
        label="שווי תיק כולל"
        value={`$${fmt(totalMarketValue)}`}
        sub={`עלות בסיס: $${fmt(totalCostBasis)}`}
      />
      <StatCard
        label="רווח / הפסד לא ממומש"
        value={`${totalUnrealizedPnL >= 0 ? '+' : ''}$${fmt(Math.abs(totalUnrealizedPnL))}`}
        sub={`${totalReturnPct >= 0 ? '+' : ''}${fmt(totalReturnPct)}% תשואה כוללת`}
        valueColor={pnlColor}
      />
      <StatCard
        label="מספר אחזקות"
        value={numberOfHoldings}
        sub={`${numberOfTransactions} טרנזקציות`}
      />
    </div>
  );
}
