import React, { useState } from 'react';
import Dashboard from './pages/Dashboard';
import UploadCSV from './components/UploadCSV';

export default function App() {
  const [portfolio, setPortfolio] = useState(null);
  const [error, setError]         = useState('');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        padding: '16px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--primary)', letterSpacing: '-0.5px' }}>
            📊 Portfolio Tracker
          </h1>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            BLINK · מיטב · בנק הפועלים — כל ההשקעות במקום אחד
          </p>
        </div>
        {portfolio && (
          <button
            onClick={() => setPortfolio(null)}
            style={{
              background: 'transparent',
              border: '1px solid var(--border)',
              color: 'var(--text-muted)',
              padding: '8px 16px',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              fontSize: 13,
            }}
          >
            העלה CSV חדש
          </button>
        )}
      </header>

      {/* Content */}
      <main style={{ flex: 1, padding: '32px 24px', maxWidth: 1400, margin: '0 auto', width: '100%' }}>
        {!portfolio ? (
          <UploadCSV onPortfolio={setPortfolio} onError={setError} error={error} />
        ) : (
          <Dashboard portfolio={portfolio} />
        )}
      </main>
    </div>
  );
}
