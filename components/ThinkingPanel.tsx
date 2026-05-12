'use client';

import { ThinkingStep } from '@/lib/types';

interface ThinkingPanelProps {
  steps: ThinkingStep[];
  activeIndex: number;
  visible: boolean;
}

export default function ThinkingPanel({ steps, activeIndex, visible }: ThinkingPanelProps) {
  if (!visible) return null;

  return (
    <div style={{
      background: 'var(--neon-dim)',
      border: '1px solid var(--neon-border)',
      borderRadius: 12,
      padding: '14px 16px',
      margin: '0 0 12px',
      animation: 'fadeUp 0.3s ease',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <div style={{
          width: 16, height: 16, borderRadius: '50%',
          border: '2px solid var(--neon)',
          borderTopColor: 'transparent',
          animation: 'spin 0.8s linear infinite',
        }} />
        <span className="font-mono" style={{ fontSize: 9, color: 'var(--neon)', letterSpacing: 2 }}>
          AGENT REASONING
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {steps.map((step, i) => {
          const isActive = i === activeIndex;
          const isDone = i < activeIndex;
          const isPending = i > activeIndex;

          return (
            <div key={step.id} style={{
              display: 'flex', alignItems: 'flex-start', gap: 10,
              opacity: isPending ? 0.25 : 1,
              transition: 'opacity 0.3s',
              animation: isActive ? 'slide-in 0.3s ease' : 'none',
            }}>
              <div style={{
                width: 16, height: 16, borderRadius: '50%', flexShrink: 0, marginTop: 1,
                background: isDone ? 'var(--neon)' : isActive ? 'transparent' : 'transparent',
                border: isDone ? 'none' : isActive ? '1.5px solid var(--neon)' : '1.5px solid rgba(0,255,136,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 9, color: '#000',
                animation: isActive ? 'thinking-pulse 1s infinite' : 'none',
              }}>
                {isDone && '✓'}
              </div>
              <span className="font-mono" style={{
                fontSize: 11,
                color: isDone ? 'var(--neon)' : isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                lineHeight: 1.5,
                transition: 'color 0.3s',
              }}>
                {step.text}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
