'use client';

import { useEffect, useState } from 'react';
import { getGreeting } from '@/lib/types';

interface HeaderProps {
  userName: string;
  isThinking: boolean;
}

export default function Header({ userName, isThinking }: HeaderProps) {
  const [time, setTime] = useState('');
  const [date, setDate] = useState('');

  useEffect(() => {
    function update() {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setDate(now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }));
    }
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '16px 24px',
      borderBottom: '1px solid var(--glass-border)',
      background: 'var(--glass)',
      backdropFilter: 'blur(12px)',
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: 'linear-gradient(135deg, #8b5cf6, #00ff88)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, animation: isThinking ? 'glow-pulse 1.5s infinite' : 'none',
        }}>✦</div>
        <div>
          <div className="font-display" style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: 1 }}>ARIA</div>
          <div className="font-mono" style={{ fontSize: 9, color: 'var(--neon)', letterSpacing: 2 }}>
            {isThinking ? 'REASONING...' : 'STANDING BY'}
          </div>
        </div>
      </div>

      {/* Greeting */}
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          {getGreeting()}{userName ? `, ${userName}` : ''}
        </div>
        <div className="font-mono" style={{ fontSize: 11, color: 'var(--text-muted)' }} suppressHydrationWarning>{date}</div>
      </div>

      {/* Clock */}
      <div style={{ textAlign: 'right' }}>
        <div className="font-mono" style={{ fontSize: 20, fontWeight: 500, color: 'var(--text-primary)', letterSpacing: 2 }} suppressHydrationWarning>{time}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
          <span style={{
            width: 6, height: 6, borderRadius: '50%',
            background: isThinking ? 'var(--amber)' : 'var(--neon)',
            display: 'inline-block',
            animation: 'glow-pulse 2s infinite',
          }} />
          <span className="font-mono" style={{ fontSize: 9, color: isThinking ? 'var(--amber)' : 'var(--neon)', letterSpacing: 1 }}>
            {isThinking ? 'PROCESSING' : 'ONLINE'}
          </span>
        </div>
      </div>
    </header>
  );
}
