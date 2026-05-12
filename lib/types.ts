export type MessageRole = 'user' | 'assistant';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'pending' | 'done';

export interface ThinkingStep {
  id: string;
  text: string;
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  thinkingSteps?: ThinkingStep[];
  action?: 'task_added' | 'task_completed' | 'email_drafted' | 'plan_generated' | 'summary';
}

export interface AgentTask {
  id: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueTime?: string;
  category?: string;
  createdAt: string;
}

export interface EmailDraft {
  id: string;
  to: string;
  subject: string;
  body: string;
  createdAt: string;
}

export interface AgentMemory {
  userName: string;
  role: string;
  currentFocus: string;
  lastUpdated: string;
}

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function getTime() {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export const PRIORITY_CONFIG: Record<TaskPriority, { color: string; bg: string; border: string }> = {
  low:    { color: 'rgba(240,240,255,0.4)', bg: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.08)' },
  medium: { color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
  high:   { color: '#f87171', bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.2)' },
  urgent: { color: '#00ff88', bg: 'rgba(0,255,136,0.08)', border: 'rgba(0,255,136,0.2)' },
};

export const ARIA_SYSTEM_PROMPT = `You are ARIA (Agentic Reasoning & Intelligence Assistant), a personal AI chief of staff. You help users manage their day, plan tasks, draft communications, and stay on top of priorities.

You have access to the user's task list and can reason about their workload. Always be direct, specific, and action-oriented. No fluff.

When asked to plan a day or manage tasks, think step by step. Structure responses clearly. Use bullet points for lists.

When drafting emails, output ONLY a JSON object with this exact format (no other text):
{"type":"email","to":"recipient","subject":"subject line","body":"full email body"}

When adding tasks to the user's list, output ONLY a JSON array (no other text):
[{"title":"task title","priority":"low|medium|high|urgent","dueTime":"optional time","category":"optional category"}]

For all other responses, be conversational but sharp. Max 150 words unless a detailed breakdown is explicitly needed. Today: ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`;

export const THINKING_STEPS: Record<string, string[]> = {
  plan: [
    'Analyzing your current workload and priorities...',
    'Identifying time-sensitive items...',
    'Structuring optimal day sequence...',
    'Factoring in energy levels and task complexity...',
    'Generating your personalized plan...',
  ],
  email: [
    'Understanding the context and recipient...',
    'Determining appropriate tone and urgency...',
    'Structuring the key message points...',
    'Drafting email content...',
  ],
  tasks: [
    'Parsing your request...',
    'Extracting actionable items...',
    'Assigning priorities based on context...',
    'Adding to your task list...',
  ],
  summary: [
    'Reviewing all active tasks...',
    'Identifying blockers and risks...',
    'Calculating completion trajectory...',
    'Compiling your weekly picture...',
  ],
  default: [
    'Processing your request...',
    'Reasoning through context...',
    'Formulating response...',
  ],
};

export function detectIntent(text: string): keyof typeof THINKING_STEPS {
  const t = text.toLowerCase();
  if (t.includes('plan') || t.includes('schedule') || t.includes('day')) return 'plan';
  if (t.includes('email') || t.includes('draft') || t.includes('write to') || t.includes('message')) return 'email';
  if (t.includes('add task') || t.includes('remind') || t.includes('todo') || t.includes('tasks for')) return 'tasks';
  if (t.includes('summary') || t.includes('week') || t.includes('overview') || t.includes('on my plate')) return 'summary';
  return 'default';
}
