'use client';

import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import Header from '@/components/Header';
import ThinkingPanel from '@/components/ThinkingPanel';
import MessageBubble from '@/components/MessageBubble';
import TaskPanel from '@/components/TaskPanel';
import EmailDraftModal from '@/components/EmailDraftModal';
import { useLocalStorage } from '@/lib/useLocalStorage';
import {
  Message, AgentTask, EmailDraft, ThinkingStep,
  uid, getTime, ARIA_SYSTEM_PROMPT, THINKING_STEPS, detectIntent,
} from '@/lib/types';

const QUICK_ACTIONS = [
  { label: '◈ Plan my day', query: 'Plan my day and help me prioritize what to work on' },
  { label: '✉ Draft an email', query: 'Draft a professional email to my client about a project delay' },
  { label: '◉ Weekly summary', query: "Give me a summary of what's on my plate this week" },
  { label: '⊕ Add tasks', query: 'Add these tasks for today: review PRs, team standup, update documentation, respond to client emails' },
];

function makeSeedMessages(): Message[] { return [
  {
    id: uid(), role: 'assistant', timestamp: getTime(),
    content: "I'm ARIA, your agentic personal assistant. I can plan your day, manage your tasks, draft emails, and give you honest status reports.\n\nWhat would you like to tackle first?",
  }]; }

export default function Home() {
  const [messages, setMessages] = useLocalStorage<Message[]>('aria_messages', makeSeedMessages());
  const [tasks, setTasks] = useLocalStorage<AgentTask[]>('aria_tasks', []);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [thinkingSteps, setThinkingSteps] = useState<ThinkingStep[]>([]);
  const [thinkingIndex, setThinkingIndex] = useState(0);
  const [showThinking, setShowThinking] = useState(false);
  const [emailDraft, setEmailDraft] = useState<EmailDraft | null>(null);
  const [copied, setCopied] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, showThinking]);

  function buildTaskContext() {
    if (tasks.length === 0) return 'No tasks currently tracked.';
    return tasks.map(t => `- [${t.status === 'done' ? 'DONE' : 'PENDING'}] ${t.title} (${t.priority}${t.dueTime ? `, ${t.dueTime}` : ''})`).join('\n');
  }

  async function runThinking(intent: string): Promise<void> {
    const steps = (THINKING_STEPS[intent] ?? THINKING_STEPS.default).map(text => ({ id: uid(), text }));
    setThinkingSteps(steps);
    setThinkingIndex(0);
    setShowThinking(true);

    for (let i = 0; i < steps.length; i++) {
      await new Promise(r => setTimeout(r, 600 + Math.random() * 400));
      setThinkingIndex(i + 1);
    }
    await new Promise(r => setTimeout(r, 300));
  }

  async function sendMessage(text?: string) {
    const q = (text ?? input).trim();
    if (!q || isThinking) return;

    setInput('');
    const userMsg: Message = { id: uid(), role: 'user', content: q, timestamp: getTime() };
    setMessages(prev => [...prev, userMsg]);
    setIsThinking(true);

    const intent = detectIntent(q);
    await runThinking(intent);
    setShowThinking(false);

    try {
      const contextualPrompt = `User's current tasks:\n${buildTaskContext()}\n\nUser message: ${q}`;
      const res = await fetch('/api/aria', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: ARIA_SYSTEM_PROMPT },
            ...messages.slice(-6).map(m => ({ role: m.role, content: m.content })),
            { role: 'user', content: contextualPrompt },
          ],
        }),
      });

      const data = await res.json();
      const raw = data.text ?? '';

      // Try email JSON
      try {
        const cleaned = raw.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (parsed.type === 'email') {
          const draft: EmailDraft = { id: uid(), to: parsed.to, subject: parsed.subject, body: parsed.body, createdAt: new Date().toISOString() };
          setEmailDraft(draft);
          const msg: Message = {
            id: uid(), role: 'assistant', timestamp: getTime(), action: 'email_drafted',
            content: `I've drafted the email to **${parsed.to || 'your recipient'}** — subject: *${parsed.subject}*. It's ready to review and copy.`,
          };
          setMessages(prev => [...prev, msg]);
          setIsThinking(false);
          return;
        }
      } catch { /* not email JSON */ }

      // Try tasks JSON array
      try {
        const cleaned = raw.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed) && parsed[0]?.title) {
          const newTasks: AgentTask[] = parsed.map((t: Partial<AgentTask>) => ({
            id: uid(), title: t.title ?? 'Untitled', priority: t.priority ?? 'medium',
            status: 'pending', dueTime: t.dueTime, category: t.category,
            createdAt: new Date().toISOString(),
          }));
          setTasks(prev => [...prev, ...newTasks]);
          const msg: Message = {
            id: uid(), role: 'assistant', timestamp: getTime(), action: 'task_added',
            content: `Added ${newTasks.length} task${newTasks.length > 1 ? 's' : ''} to your board:\n${newTasks.map(t => `• ${t.title} (${t.priority})`).join('\n')}`,
          };
          setMessages(prev => [...prev, msg]);
          setIsThinking(false);
          return;
        }
      } catch { /* not tasks JSON */ }

      // Plain response
      const action = intent === 'plan' ? 'plan_generated' : intent === 'summary' ? 'summary' : undefined;
      const msg: Message = { id: uid(), role: 'assistant', content: raw, timestamp: getTime(), action };
      setMessages(prev => [...prev, msg]);
    } catch {
      setMessages(prev => [...prev, { id: uid(), role: 'assistant', content: 'Connection error. Please check your API configuration.', timestamp: getTime() }]);
    } finally {
      setIsThinking(false);
      setThinkingSteps([]);
      setThinkingIndex(0);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  }

  function toggleTask(id: string) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: t.status === 'done' ? 'pending' : 'done' } : t));
  }

  function clearDone() {
    setTasks(prev => prev.filter(t => t.status !== 'done'));
  }

  function copyEmail() {
    if (!emailDraft) return;
    navigator.clipboard.writeText(`To: ${emailDraft.to}\nSubject: ${emailDraft.subject}\n\n${emailDraft.body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function clearConversation() {
    setMessages(makeSeedMessages());
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', background: 'var(--bg)' }}>
      <Header userName="" isThinking={isThinking} />

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Main chat area */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {messages.map(msg => <MessageBubble key={msg.id} message={msg} />)}
            {showThinking && (
              <ThinkingPanel steps={thinkingSteps} activeIndex={thinkingIndex} visible={showThinking} />
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick actions */}
          <div style={{ padding: '0 24px 12px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {QUICK_ACTIONS.map(a => (
              <button key={a.label} onClick={() => sendMessage(a.query)} disabled={isThinking} style={{
                background: 'var(--glass)', border: '1px solid var(--glass-border)',
                borderRadius: 20, padding: '6px 14px', fontSize: 11,
                color: 'var(--text-secondary)', cursor: isThinking ? 'not-allowed' : 'pointer',
                fontFamily: 'JetBrains Mono, monospace', letterSpacing: 0.5,
                transition: 'all 0.2s', opacity: isThinking ? 0.5 : 1,
              }}
                onMouseEnter={e => { if (!isThinking) { e.currentTarget.style.borderColor = 'var(--neon-border)'; e.currentTarget.style.color = 'var(--neon)'; } }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--glass-border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
              >{a.label}</button>
            ))}
            {messages.length > 2 && (
              <button onClick={clearConversation} style={{
                background: 'transparent', border: '1px solid var(--glass-border)',
                borderRadius: 20, padding: '6px 14px', fontSize: 11,
                color: 'var(--text-muted)', cursor: 'pointer', marginLeft: 'auto',
                transition: 'all 0.2s',
              }}
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--red)'; e.currentTarget.style.borderColor = 'rgba(248,113,113,0.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--glass-border)'; }}
              >Clear chat</button>
            )}
          </div>

          {/* Input area */}
          <div style={{ padding: '0 24px 20px' }}>
            <div style={{
              display: 'flex', gap: 10, alignItems: 'flex-end',
              background: 'var(--glass)', border: '1px solid var(--glass-border)',
              borderRadius: 14, padding: '12px 14px',
              transition: 'border-color 0.2s',
            }}
              onFocusCapture={e => (e.currentTarget.style.borderColor = 'var(--neon-border)')}
              onBlurCapture={e => (e.currentTarget.style.borderColor = 'var(--glass-border)')}
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask ARIA anything — plan your day, draft emails, manage tasks..."
                rows={2}
                disabled={isThinking}
                style={{
                  flex: 1, background: 'transparent', border: 'none', outline: 'none',
                  color: 'var(--text-primary)', fontSize: 13, fontFamily: 'Inter, sans-serif',
                  resize: 'none', lineHeight: 1.6,
                }}
              />
              <button onClick={() => sendMessage()} disabled={!input.trim() || isThinking} style={{
                width: 36, height: 36, borderRadius: 10, border: 'none', flexShrink: 0,
                background: !input.trim() || isThinking ? 'var(--glass-border)' : 'var(--neon)',
                color: !input.trim() || isThinking ? 'var(--text-muted)' : '#000',
                cursor: !input.trim() || isThinking ? 'not-allowed' : 'pointer',
                fontSize: 16, fontWeight: 700, transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>↑</button>
            </div>
            <div className="font-mono" style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 6, textAlign: 'center', letterSpacing: 1 }}>
              ENTER TO SEND · SHIFT+ENTER FOR NEW LINE · POWERED BY NVIDIA LLM
            </div>
          </div>
        </main>

        <TaskPanel tasks={tasks} onToggle={toggleTask} onClear={clearDone} />
      </div>

      {emailDraft && (
        <EmailDraftModal
          draft={emailDraft}
          onClose={() => setEmailDraft(null)}
          onCopy={copyEmail}
        />
      )}
    </div>
  );
}
