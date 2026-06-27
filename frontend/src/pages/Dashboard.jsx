import React from 'react';
import SummaryCards   from '../components/SummaryCards';
import HoldingsTable  from '../components/HoldingsTable';
import AllocationChart from '../components/AllocationChart';
import Insights        from '../components/Insights';
import Scenarios       from '../components/Scenarios';

export default function Dashboard({ portfolio }) {
  const { summary, holdings, allocation, risks, scenarios, insights } = portfolio;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Summary KPIs */}
      <SummaryCards summary={summary} />

      {/* Row: Allocation + Insights/Risks */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <AllocationChart allocation={allocation} />
        <Insights insights={insights} risks={risks} />
      </div>

      {/* Holdings table — full width */}
      <HoldingsTable holdings={holdings} />

      {/* Scenarios */}
      <Scenarios scenarios={scenarios} currentValue={summary.totalMarketValue} />

      <p style={{
        textAlign: 'center',
        fontSize: 11,
        color: 'var(--text-muted)',
        paddingBottom: 16,
        lineHeight: 1.6,
      }}>
        המחיר הנוכחי מבוסס על מחיר הרכישה האחרון (MVP — ללא עדכון מחירים בזמן אמת).
        לנתונים מדויקים חבר עדכון מחירים חי.
      </p>
    </div>
  );
}
