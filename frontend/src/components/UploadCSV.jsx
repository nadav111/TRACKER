import React, { useState, useRef } from 'react';
import { uploadCSV } from '../api/portfolio';

const SAMPLE_CSV = `date,symbol,type,quantity,price,currency
2024-01-15,VOO,buy,10,420,USD
2024-02-01,QQQ,buy,5,380,USD
2024-03-10,AAPL,buy,15,175,USD
2024-04-05,MSFT,buy,8,410,USD
2024-05-20,VOO,buy,5,460,USD
2024-06-01,GLD,buy,20,215,USD`;

export default function UploadCSV({ onPortfolio, onError, error }) {
  const [dragging, setDragging]   = useState(false);
  const [loading, setLoading]     = useState(false);
  const inputRef                  = useRef();

  async function handleFile(file) {
    if (!file) return;
    setLoading(true);
    onError('');
    try {
      const result = await uploadCSV(file);
      onPortfolio(result.portfolio);
    } catch (e) {
      onError(e.response?.data?.error || 'שגיאה בעיבוד הקובץ');
    } finally {
      setLoading(false);
    }
  }

  function downloadSample() {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'sample_portfolio.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div style={{ maxWidth: 640, margin: '80px auto', textAlign: 'center' }}>
      <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>העלאת תיק השקעות</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: 40, fontSize: 15 }}>
        העלה קובץ CSV עם הטרנזקציות שלך ותקבל ניתוח מלא של התיק
      </p>

      {/* Drop zone */}
      <div
        className="card"
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
        onClick={() => inputRef.current.click()}
        style={{
          border: `2px dashed ${dragging ? 'var(--primary)' : 'var(--border)'}`,
          background: dragging ? 'rgba(108,123,255,0.06)' : 'var(--surface)',
          cursor: 'pointer',
          padding: '56px 32px',
          marginBottom: 24,
          transition: 'all 0.2s',
        }}
      >
        <div style={{ fontSize: 48, marginBottom: 16 }}>📁</div>
        {loading ? (
          <p style={{ color: 'var(--primary)', fontWeight: 600 }}>מעבד נתונים...</p>
        ) : (
          <>
            <p style={{ fontWeight: 600, marginBottom: 8 }}>גרור קובץ CSV לכאן</p>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>או לחץ לבחירת קובץ</p>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          style={{ display: 'none' }}
          onChange={e => handleFile(e.target.files[0])}
        />
      </div>

      {error && (
        <div style={{
          background: 'rgba(248,113,113,0.1)',
          border: '1px solid var(--red)',
          borderRadius: 'var(--radius-sm)',
          padding: '12px 16px',
          color: 'var(--red)',
          marginBottom: 24,
          fontSize: 14,
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Format reference */}
      <div className="card" style={{ textAlign: 'right', marginBottom: 16 }}>
        <p style={{ fontWeight: 600, marginBottom: 12, fontSize: 14 }}>פורמט CSV נדרש:</p>
        <pre style={{
          background: 'var(--surface2)',
          padding: '12px 16px',
          borderRadius: 'var(--radius-sm)',
          fontSize: 12,
          color: 'var(--text-muted)',
          overflowX: 'auto',
          direction: 'ltr',
          textAlign: 'left',
        }}>
{`date,symbol,type,quantity,price,currency
2025-01-01,VOO,buy,10,400,USD
2025-02-01,QQQ,sell,2,360,USD`}
        </pre>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10 }}>
          עמודות: <strong>date</strong> (YYYY-MM-DD) · <strong>symbol</strong> · <strong>type</strong> (buy/sell) · <strong>quantity</strong> · <strong>price</strong> · <strong>currency</strong>
        </p>
      </div>

      <button
        onClick={downloadSample}
        style={{
          background: 'transparent',
          border: '1px solid var(--primary)',
          color: 'var(--primary)',
          padding: '10px 24px',
          borderRadius: 'var(--radius-sm)',
          cursor: 'pointer',
          fontSize: 14,
          fontWeight: 500,
        }}
      >
        ⬇ הורד קובץ דוגמה
      </button>
    </div>
  );
}
