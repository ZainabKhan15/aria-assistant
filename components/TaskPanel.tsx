'use client';

import { AgentTask, PRIORITY_CONFIG } from '@/lib/types';

interface TaskPanelProps {
  tasks: AgentTask[];
  onToggle: (id: string) => void;
  onClear: () => void;
}

export default function TaskPanel({ tasks, onToggle, onClear }: TaskPanelProps) {
  const pending = tasks.filter(t => t.status === 'pending');
  const done = tasks.filter(t => t.status === 'done');

  return (
    <aside style={{
      width: 280,
      borderLeft: '1px solid var(--glass-border)',
      background: 'var(--glass)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 16px 12px',
        borderBottom: '1px solid var(--glass-border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div>
          <div className="font-mono" style={{ fontSize: 10, color: 'var(--neon)', letterSpacing: 2, marginBottom: 2 }}>TASK BOARD</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{pending.length} active · {done.length} done</div>
        </div>
        {done.length > 0 && (
          <button onClick={onClear} style={{
            background: 'transparent', border: '1px solid var(--glass-border)',
            borderRadius: 6, padding: '4px 8px', fontSize: 10,
            color: 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--red)'; e.currentTarget.style.color = 'var(--red)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--glass-border)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
          >
            Clear done
          </button>
        )}
      </div>

      {/* Progress bar */}
      {tasks.length > 0 && (
        <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--glass-border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Progress</span>
            <span className="font-mono" style={{ fontSize: 10, color: 'var(--neon)' }}>
              {tasks.length > 0 ? Math.round((done.length / tasks.length) * 100) : 0}%
            </span>
          </div>
          <div style={{ height: 3, background: 'var(--glass-border)', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{
              width: `${tasks.length > 0 ? (done.length / tasks.length) * 100 : 0}%`,
              height: '100%', background: 'var(--neon)', borderRadius: 2, transition: 'width 0.5s ease',
            }} />
          </div>
        </div>
      )}

      {/* Tasks */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 12px' }}>
        {tasks.length === 0 && (
          <div style={{ padding: 16, textAlign: 'center' }}>
            <div style={{ fontSize: 24, marginBottom: 8, opacity: 0.3 }}>◈</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
              No tasks yet. Ask ARIA to plan your day or add tasks.
            </div>
          </div>
        )}

        {pending.length > 0 && (
          <>
            <div className="font-mono" style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: 1.5, marginBottom: 8, padding: '0 4px' }}>ACTIVE</div>
            {pending.map(task => {
              const p = PRIORITY_CONFIG[task.priority];
              return (
                <div key={task.id} onClick={() => onToggle(task.id)} style={{
                  padding: '10px 12px', borderRadius: 8, marginBottom: 6, cursor: 'pointer',
                  background: 'var(--glass)', border: '1px solid var(--glass-border)',
                  transition: 'all 0.2s', animation: 'fadeUp 0.2s ease',
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--neon-border)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--glass-border)'; }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{
                      width: 14, height: 14, borderRadius: 4, border: `1.5px solid ${p.color}`,
                      flexShrink: 0, marginTop: 1,
                    }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, color: 'var(--text-primary)', lineHeight: 1.4, marginBottom: 5 }}>{task.title}</div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{
                          fontSize: 9, padding: '2px 6px', borderRadius: 4,
                          background: p.bg, color: p.color, border: `1px solid ${p.border}`,
                          fontFamily: 'JetBrains Mono, monospace', letterSpacing: 0.5,
                        }}>{task.priority}</span>
                        {task.dueTime && <span style={{ fontSize: 9, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>{task.dueTime}</span>}
                        {task.category && <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>{task.category}</span>}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {done.length > 0 && (
          <>
            <div className="font-mono" style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: 1.5, margin: '12px 0 8px', padding: '0 4px' }}>COMPLETED</div>
            {done.map(task => (
              <div key={task.id} onClick={() => onToggle(task.id)} style={{
                padding: '8px 12px', borderRadius: 8, marginBottom: 5, cursor: 'pointer',
                background: 'transparent', border: '1px solid var(--glass-border)',
                opacity: 0.45, transition: 'opacity 0.2s',
              }}
                onMouseEnter={e => (e.currentTarget.style.opacity = '0.7')}
                onMouseLeave={e => (e.currentTarget.style.opacity = '0.45')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 14, height: 14, borderRadius: 4, background: 'var(--neon)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 9, color: '#000', fontWeight: 700, flexShrink: 0,
                  }}>✓</div>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', textDecoration: 'line-through' }}>{task.title}</span>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </aside>
  );
}
