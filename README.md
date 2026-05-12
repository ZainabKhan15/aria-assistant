
# ARIA

### Agentic Reasoning and Intelligence Assistant

ARIA is a personal AI chief of staff built for operators, founders, and professionals who need more than a chatbot. It plans your day, manages your task board, drafts communications, and delivers honest status assessments — all through a single conversational interface backed by a live reasoning engine that thinks out loud before every response.

---

## Overview

Most AI assistants respond. ARIA reasons. Every query triggers a visible multi-step reasoning sequence — intent detection, context analysis, step-by-step deliberation — before a response is produced. This transparency is not cosmetic. It reflects the actual inference process: the system detects the nature of each request, selects the appropriate reasoning pathway, and structures its output accordingly. The result is an assistant that feels deliberate rather than reactive.

ARIA handles four distinct output modes — natural language responses, structured task generation, email drafting, and day planning — each with its own parsing and rendering logic. The interface adapts to whichever mode the response falls into, without requiring the user to specify it explicitly.

---

## Architecture

ARIA is a single Next.js application with a server-side Azure OpenAI API proxy. Conversation history and task state are persisted in localStorage. The reasoning animation is driven client-side with timed state transitions synchronized to the inference request lifecycle.

```
app/
├── api/
│   └── aria/
│       └── route.ts            # Server-side Azure OpenAI API proxy
├── page.tsx                    # Root orchestration, intent detection, state
├── layout.tsx
└── globals.css                 # Dark glassmorphism design system

components/
├── Header.tsx                  # Live clock, agent status, greeting
├── ThinkingPanel.tsx           # Animated reasoning step visualizer
├── MessageBubble.tsx           # Chat message renderer with action badges
├── TaskPanel.tsx               # Autonomous task board with streak tracking
└── EmailDraftModal.tsx         # Drafted email viewer with copy action

lib/
├── types.ts                    # Shared types, intent map, system prompt
└── useLocalStorage.ts          # Persistent state hook
```

---

## Reasoning Engine

ARIA's most distinctive feature is the Thinking Panel — a real-time visualization of the agent's reasoning process that appears before every response.

When a query is received, the system runs intent detection against the input text to classify it into one of five categories: `plan`, `email`, `tasks`, `summary`, or `default`. Each category maps to a curated set of reasoning steps that describe what the agent is actually doing — analyzing workload, determining tone, extracting actionable items, and so on.

The steps animate sequentially with checkmarks as each phase completes, building anticipation before the response renders. The panel disappears once the inference result arrives, replaced by the structured output.

```typescript
// Intent detection — maps user input to reasoning pathway
function detectIntent(text: string): keyof typeof THINKING_STEPS {
  const t = text.toLowerCase();
  if (t.includes('plan') || t.includes('day'))     return 'plan';
  if (t.includes('email') || t.includes('draft'))  return 'email';
  if (t.includes('add task') || t.includes('todo')) return 'tasks';
  if (t.includes('summary') || t.includes('week')) return 'summary';
  return 'default';
}
```

---

## Output Modes

ARIA's response parser handles four distinct output types, each with dedicated rendering:

**Natural Language**
Default mode for planning, summaries, and strategic advice. Rendered as a standard message bubble with markdown-style bold text support.

**Task Generation**
When the model returns a JSON array with task objects, ARIA automatically parses and adds them to the Task Panel with priority badges, assignee initials, due dates, and estimated hours. The user receives a confirmation message summarizing what was added.

**Email Drafting**
When the model returns a JSON object with `type: "email"`, ARIA opens the Email Draft Modal with the full draft — recipient, subject line, and body — formatted for immediate review and one-click clipboard copy.

**Day Planning**
Classified as a plan-type response. Returns structured natural language with an action badge marking it as a generated plan. The full conversation context is preserved so follow-up queries can refine the plan.

---

## Key Features

**Live Reasoning Visualization**
The Thinking Panel renders before every response, showing the agent's deliberation process in real time. Steps are intent-aware — a planning query shows planning steps, an email query shows drafting steps. Each step checks off as the reasoning progresses.

**Autonomous Task Board**
The Task Panel on the right sidebar maintains a persistent task list that ARIA manages autonomously. Tasks can be added by the agent via natural language commands or checked off manually. Completed tasks show a strikethrough and dim — a satisfying completion visual.

**Email Drafting with Modal Preview**
ARIA drafts complete emails from a single natural language description. The draft renders in a full-screen modal with recipient, subject, and body fields visible before copying to clipboard.

**Persistent Conversation and Task State**
Both the conversation history and task list are stored in localStorage. The full session — messages, timestamps, action badges, task statuses — survives page refresh and browser restart.

**Quick Actions**
Four preset quick-action buttons trigger the most common use cases instantly: Plan My Day, Draft an Email, Weekly Summary, and Add Tasks. These are designed to demonstrate the full capability range in under thirty seconds.

---

## Tech Stack

| Layer             | Technology                                 |
| ----------------- | ------------------------------------------ |
| Framework         | Next.js 15 (App Router)                    |
| Language          | TypeScript                                 |
| AI Inference      | Azure OpenAI — gpt-4o (or similar)         |
| State Persistence | localStorage via custom hook               |
| Styling           | CSS Variables, glassmorphism design system |
| Typography        | Syne + JetBrains Mono + Inter              |

---

## Getting Started

**Prerequisites**

* Node.js 18 or higher
* Azure OpenAI endpoint and API key with access to a chat model (e.g., gpt-4o)

**Installation**

```bash
git clone <repository-url>
cd 03_aria-assistant
npm install
```

**Environment Configuration**

Create a `.env.local` file in the project root:

```env
AZURE_OPENAI_API_KEY=your_azure_api_key_here
AZURE_OPENAI_ENDPOINT=https://your-resource-name.openai.azure.com
AZURE_OPENAI_DEPLOYMENT_NAME=your_deployment_name
AZURE_OPENAI_API_VERSION=2024-02-01
```

**Run Development Server**

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

**Production Build**

```bash
npm run build
npm start
```

---

## Design System

ARIA uses a deep space glassmorphism aesthetic — near-black backgrounds with frosted glass cards, neon green operational accents, and purple gradient highlights. The visual language signals intelligence, precision, and autonomous capability.

| Token         | Value                      | Usage                                  |
| ------------- | -------------------------- | -------------------------------------- |
| Background    | `#080a12`                | Main application background            |
| Glass Surface | `rgba(255,255,255,0.04)` | Cards, panels, input areas             |
| Glass Border  | `rgba(255,255,255,0.08)` | Subtle panel separation                |
| Neon Green    | `#00ff88`                | Agent status, thinking steps, progress |
| Purple        | `#8b5cf6`                | User messages, brand gradient          |
| Cyan          | `#06b6d4`                | Secondary accents                      |
| Typography    | Syne + JetBrains Mono      | Display for headings, mono for labels  |

---

## System Prompt Design

ARIA operates under a structured system prompt that defines four behavioral modes. The prompt explicitly instructs the model to return strict JSON for task generation and email drafting — enabling the client to detect output type and route to the appropriate renderer without any additional API calls.

The prompt includes the current date and instructs ARIA to be direct, action-oriented, and opinionated. Hedging is explicitly discouraged. Responses are capped at 150 words for non-detailed requests to maintain conversational pacing.

---

## API Reference

**POST /api/aria**

Proxies requests to the Azure OpenAI inference API. Accepts a full messages array including system prompt and conversation history.

```typescript
// Request
{
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[]
}

// Response
{
  text: string   // JSON for tasks/email, prose for all other modes
}
```

---

## Hydration Notes

ARIA uses client-only time and date values in several components. All time-sensitive DOM elements use `suppressHydrationWarning` to prevent React hydration mismatches between server-rendered and client-rendered output. Seed messages are generated via a factory function called at runtime rather than at module initialization, ensuring consistent timestamps across server and client.

---

## License

Built for Hackathon 2026. All rights reserved.
