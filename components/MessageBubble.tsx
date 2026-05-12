'use client';

import { Message } from '@/lib/types';

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  function formatContent(text: string) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/^• /gm, '&bull; ')
      .replace(/^- /gm, '&bull; ')
      .replace(/\n/g, '<br/>');
  }

  return (
    <div style={{
      display: 'flex',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      animation: 'fadeUp 0.25s ease',
      marginBottom: 4,
    }}>
      {!isUser && (
        <div style={{
          width: 28, height: 28, borderRadius: 8, flexShrink: 0,
          background: 'linear-gradient(135deg, #8b5cf6, #00ff88)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, marginRight: 10, marginTop: 2,
        }}>✦</div>
      )}

      <div style={{ maxWidth: '78%' }}>
        {/* Action badge */}
        {message.action && (
          <div style={{
            fontSize: 9, fontFamily: 'JetBrains Mono, monospace',
            letterSpacing: 1.5, marginBottom: 5,
            color: 'var(--neon)',
          }}>
            {{
              task_added: '⊕ TASKS ADDED',
              task_completed: '✓ TASK COMPLETED',
              email_drafted: '✉ EMAIL DRAFTED',
              plan_generated: '◈ PLAN GENERATED',
              summary: '◉ SUMMARY READY',
            }[message.action]}
          </div>
        )}

        <div style={{
          padding: isUser ? '10px 14px' : '12px 16px',
          borderRadius: isUser ? '14px 14px 4px 14px' : '4px 14px 14px 14px',
          background: isUser
            ? 'linear-gradient(135deg, #8b5cf6, #6d28d9)'
            : 'var(--glass)',
          border: isUser ? 'none' : '1px solid var(--glass-border)',
          fontSize: 13,
          color: 'var(--text-primary)',
          lineHeight: 1.7,
        }} dangerouslySetInnerHTML={{ __html: formatContent(message.content) }} />

        <div className="font-mono" style={{
          fontSize: 9, color: 'var(--text-muted)',
          marginTop: 4, textAlign: isUser ? 'right' : 'left',
        }} suppressHydrationWarning>
          {message.timestamp}
        </div>
      </div>

      {isUser && (
        <div style={{
          width: 28, height: 28, borderRadius: 8, flexShrink: 0,
          background: 'var(--purple-dim)', border: '1px solid var(--purple-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, color: 'var(--purple)', marginLeft: 10, marginTop: 2,
          fontFamily: 'Syne, sans-serif', fontWeight: 700,
        }}>U</div>
      )}
    </div>
  );
}
