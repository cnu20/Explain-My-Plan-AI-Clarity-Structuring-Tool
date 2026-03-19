# Explain My Plan — AI Clarity & Structuring Tool

> Turn vague ideas into structured, actionable plans — powered by Gemini AI.

**Live Demo:** [Deploy to Vercel and add link here]  
**Assignment:** KALNET Intern Assignment

---

## Overview

**Explain My Plan** is a web application that accepts raw, unstructured ideas and converts them into clear, actionable outputs using AI. It helps users identify gaps in their planning and provides concrete next steps.

### Features
- **Structured Breakdown** — Extracts Goal, Method, Steps, Timeline from free-form input
- **Missing Elements Detection** — Identifies gaps in goal clarity, execution, resources, timeline
- **Simplified Version** — One-sentence distillation of the plan
- **Actionable Next Steps** — 5 specific, immediately actionable items
- **Clarity Score (0–100)** — Transparent scoring with breakdown by factor
- **Before vs After Comparison** — Visual diff of raw input vs structured output
- **Session History** — Track score improvements across iterations
- **Iteration Capability** — Refine input and re-analyze at any time

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React 18, CSS Modules |
| Backend | Next.js API Routes (serverless) |
| AI | Google Gemini 1.5 Flash |
| Deployment | Vercel |

---

## Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/explain-my-plan.git
cd explain-my-plan
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
```bash
cp .env.example .env.local
```
Edit `.env.local` and add your Gemini API key:
```
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Run locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

### 5. Deploy to Vercel
```bash
npm install -g vercel
vercel
```
Add `GEMINI_API_KEY` as an environment variable in the Vercel dashboard under **Settings → Environment Variables**.

---

## Prompt Design

### Philosophy
The prompt is designed to extract maximum structure from minimal input using a strict JSON schema. Key design decisions:

1. **Role framing** — The AI is told it is an "expert plan analysis AI" to set the right tone and depth of analysis.

2. **Strict output contract** — The prompt specifies the exact JSON structure required. This ensures consistent, parseable responses without hallucinated fields.

3. **Explicit scoring rules** — Rather than asking the AI to "score the plan," the prompt defines exact criteria (+25 per factor). This makes scoring transparent and reproducible.

4. **Separation of concerns** — The prompt separates: simplification, structuring, gap detection, and action generation into distinct JSON fields. This prevents the AI from conflating them.

5. **Temperature 0.4** — Low enough for consistent structured output, high enough for varied, useful action suggestions.

### Prompt structure (simplified)
```
You are an expert plan analysis AI.
Return ONLY valid JSON with this exact structure: {...}

SCORING LOGIC:
- hasGoal = true → +25 pts
- hasSteps = true → +25 pts
- hasTimeline = true → +25 pts
- hasPlan = true → +25 pts

User's input: "..."
```

---

## Clarity Score Logic

The score is calculated from 4 binary factors, each worth 25 points:

| Factor | Condition | Points |
|--------|-----------|--------|
| `hasGoal` | A specific, defined goal is stated | +25 |
| `hasSteps` | At least 2 concrete execution steps are mentioned | +25 |
| `hasTimeline` | A timeframe or deadline is explicitly stated | +25 |
| `hasPlan` | A method, strategy, or approach is defined | +25 |

**Total = sum of applicable points (0, 25, 50, 75, or 100)**

The scoring is intentionally simple and transparent — users can see exactly which factors they're missing and improve their input accordingly.

**Score labels:**
- 0–39: Needs Work
- 40–69: Developing  
- 70–89: Solid Plan
- 90–100: Excellent

---

## Challenges & Approach (200 words)

### Challenges Faced
The primary challenge was ensuring consistent, parseable JSON output from the AI. LLMs sometimes wrap responses in markdown code blocks or add explanatory text, which breaks JSON parsing. I solved this by adding a robust cleaning step that strips markdown fences before parsing, plus a fallback regex extractor that finds JSON within any surrounding text.

The second challenge was designing a scoring system that feels both honest and encouraging. A purely mechanical score risks being discouraging for genuinely good plans that lack explicit keyword mentions (e.g., someone who writes "I'll do this over summer" implies a timeline but doesn't state it explicitly). I tuned the AI instructions to interpret intent, not just keywords.

### AI Prompting Approach
I treated the prompt as a contract between the application and the AI. By specifying the exact JSON schema, scoring rules, and output requirements upfront, the AI functions as a structured data extractor rather than a free-form responder. Each field in the JSON maps directly to a UI component, creating a tight coupling between the prompt design and the user interface. This "schema-first" prompting approach ensures reliability and makes it easy to extend the output with new fields in the future.

---

## Project Structure

```
explain-my-plan/
├── pages/
│   ├── index.js          # Main UI page
│   ├── _app.js           # App wrapper
│   ├── _document.js      # HTML document
│   └── api/
│       └── analyze.js    # Gemini API route
├── styles/
│   ├── globals.css       # Global styles
│   └── Home.module.css   # Component styles
├── .env.example          # Environment template
├── .env.local            # Local secrets (git-ignored)
├── next.config.js
└── package.json
```
