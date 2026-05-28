import React from 'react';

export default function Confirm({ title, message, onConfirm, onCancel, danger = true }) {
  return (
    <div className="confirm-overlay" onClick={onCancel}>
      <div className="confirm-box" onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>{danger ? '⚠️' : '❓'}</div>
        <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, color: '#0d1b3e', marginBottom: 8 }}>{title}</div>
        <div style={{ fontSize: 13, color: '#8a7f6a', marginBottom: 24, lineHeight: 1.6 }}>{message}</div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button className="btn btn-ghost" style={{ minWidth: 90 }} onClick={onCancel}>Cancel</button>
          <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} style={{ minWidth: 90 }} onClick={onConfirm}>
            {danger ? 'Delete' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}
