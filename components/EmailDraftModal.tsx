'use client';

import { EmailDraft } from '@/lib/types';

interface EmailDraftModalProps {
  draft: EmailDraft;
  onClose: () => void;
  onCopy: () => void;
}

export default function EmailDraftModal({ draft, onClose, onCopy }: EmailDraftModalProps) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50,
      background: 'rgba(8,10,18,0.85)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      backdropFilter: 'blur(8px)',
      animation: 'fadeIn 0.2s ease',
    }}>
      <div style={{
        width: 560,
        background: 'var(--bg-2)',
        border: '1px solid var(--glass-border)',
        borderRadius: 16,
        overflow: 'hidden',
        animation: 'fadeUp 0.25s ease',
        boxShadow: '0 32px 80px rgba(0,0,0,0.5)',
      }}>
        {/* Header */}
        <div style={{
          padding: '14px 20px',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'var(--glass)',
        }}>
          <div className="font-mono" style={{ fontSize: 10, color: 'var(--neon)', letterSpacing: 2 }}>✉ EMAIL DRAFT</div>
          <button onClick={onClose} style={{
            background: 'transparent', border: 'none', color: 'var(--text-muted)',
            fontSize: 18, cursor: 'pointer', lineHeight: 1,
          }}>×</button>
        </div>

        {/* Fields */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--glass-border)' }}>
          <div style={{ marginBottom: 10 }}>
            <span className="font-mono" style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1 }}>TO: </span>
            <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{draft.to || 'Recipient'}</span>
          </div>
          <div>
            <span className="font-mono" style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1 }}>SUBJECT: </span>
            <span style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{draft.subject}</span>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '16px 20px', maxHeight: 320, overflowY: 'auto' }}>
          <pre style={{
            fontFamily: 'Inter, sans-serif', fontSize: 13,
            color: 'var(--text-secondary)', lineHeight: 1.8,
            whiteSpace: 'pre-wrap', wordBreak: 'break-word',
          }}>{draft.body}</pre>
        </div>

        {/* Actions */}
        <div style={{
          padding: '12px 20px', borderTop: '1px solid var(--glass-border)',
          display: 'flex', gap: 10, background: 'var(--glass)',
        }}>
          <button onClick={onClose} style={{
            flex: 1, padding: '9px', borderRadius: 8,
            border: '1px solid var(--glass-border)', background: 'transparent',
            color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer',
          }}>Close</button>
          <button onClick={onCopy} style={{
            flex: 2, padding: '9px', borderRadius: 8, border: 'none',
            background: 'var(--neon)', color: '#000', fontSize: 12, fontWeight: 600, cursor: 'pointer',
            fontFamily: 'JetBrains Mono, monospace', letterSpacing: 1,
          }}>COPY TO CLIPBOARD</button>
        </div>
      </div>
    </div>
  );
}
