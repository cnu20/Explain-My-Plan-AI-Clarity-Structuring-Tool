import Head from 'next/head'
import { useState, useRef, useEffect } from 'react'
import styles from '../styles/Home.module.css'

const EXAMPLES = [
  "I want to start a YouTube channel and earn money quickly",
  "I'm thinking of launching a mobile app for pet owners",
  "I want to lose weight and get fit this year",
  "I plan to learn web development and get a job in 3 months",
]

function ScoreRing({ score }) {
  const color =
    score < 40 ? 'var(--score-low)' :
    score < 70 ? 'var(--score-mid)' :
    'var(--score-high)'
  const r = 42
  const circ = 2 * Math.PI * r
  const dash = (score / 100) * circ
  const label =
    score < 40 ? 'Needs Work' :
    score < 70 ? 'Developing' :
    score < 90 ? 'Solid Plan' : 'Excellent'

  return (
    <div className={styles.scoreRing}>
      <svg width="110" height="110" viewBox="0 0 110 110">
        <circle cx="55" cy="55" r={r} stroke="var(--border)" strokeWidth="6" fill="none" />
        <circle
          cx="55" cy="55" r={r}
          stroke={color} strokeWidth="6" fill="none"
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeLinecap="round"
          style={{ transform: 'rotate(-90deg)', transformOrigin: '55px 55px', transition: 'stroke-dasharray 1s ease' }}
        />
      </svg>
      <div className={styles.scoreInner}>
        <span className={styles.scoreNum} style={{ color }}>{score}</span>
        <span className={styles.scoreLabel} style={{ color }}>{label}</span>
      </div>
    </div>
  )
}

function ScoreFactor({ label, active }) {
  return (
    <div className={`${styles.scoreFactor} ${active ? styles.scoreFactorActive : ''}`}>
      <span className={styles.scoreFactorDot} />
      <span>{label}</span>
    </div>
  )
}

function Card({ variant, label, icon, children, full }) {
  return (
    <div className={`${styles.card} ${styles[`card_${variant}`]} ${full ? styles.cardFull : ''}`}>
      <div className={styles.cardHeader}>
        <span className={styles.cardIcon}>{icon}</span>
        <span className={styles.cardLabel}>{label}</span>
      </div>
      <div className={styles.cardBody}>{children}</div>
    </div>
  )
}

function BeforeAfter({ before, after }) {
  return (
    <div className={styles.beforeAfter}>
      <div className={styles.baSide}>
        <div className={styles.baTag}>BEFORE</div>
        <p className={styles.baText}>{before}</p>
      </div>
      <div className={styles.baArrow}>→</div>
      <div className={styles.baSide}>
        <div className={`${styles.baTag} ${styles.baTagAfter}`}>AFTER</div>
        <p className={`${styles.baText} ${styles.baTextAfter}`}>{after}</p>
      </div>
    </div>
  )
}

export default function Home() {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])
  const resultsRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    if (result && resultsRef.current) {
      setTimeout(() => resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150)
    }
  }, [result])

  async function analyze() {
    if (!input.trim() || loading) return
    setLoading(true)
    setError('')

    const prevInput = input

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: input.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to analyze')
      setResult({ ...data, originalInput: prevInput })
      setHistory(h => [{ input: prevInput, score: data.score, ts: Date.now() }, ...h].slice(0, 5))
    } catch (e) {
      setError(e.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setResult(null)
    setInput('')
    setError('')
    textareaRef.current?.focus()
  }

  function reiterate() {
    setResult(null)
    setError('')
    textareaRef.current?.focus()
  }

  const r = result

  return (
    <>
      <Head>
        <title>Explain My Plan — AI Clarity Tool</title>
      </Head>

      {/* Background grid */}
      <div className={styles.bgGrid} aria-hidden="true" />
      <div className={styles.bgGlow} aria-hidden="true" />

      <main className={styles.main}>

        {/* ── HEADER ── */}
        <header className={styles.header}>
          <div className={styles.headerBadge}>
            <span className={styles.badgeDot} />
            AI Clarity &amp; Structuring Tool
          </div>
          <h1 className={styles.h1}>
            Explain<br />
            <span className={styles.h1Accent}>My Plan</span>
          </h1>
          <p className={styles.subtitle}>
            Turn vague ideas into structured, actionable clarity — in seconds.
          </p>
        </header>

        {/* ── INPUT SECTION ── */}
        <section className={styles.inputSection}>
          <label className={styles.inputLabel} htmlFor="planInput">
            Your idea or plan
          </label>
          <div className={styles.textareaWrap}>
            <textarea
              id="planInput"
              ref={textareaRef}
              className={styles.textarea}
              placeholder={"e.g. I want to start a YouTube channel and earn money quickly..."}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) analyze() }}
              rows={5}
            />
            <div className={styles.textareaFooter}>
              <span className={styles.charCount}>{input.length} chars</span>
              <span className={styles.ctrlHint}>Ctrl + Enter to analyze</span>
            </div>
          </div>

          <div className={styles.exampleRow}>
            <span className={styles.exampleLabel}>Try an example:</span>
            {EXAMPLES.map(ex => (
              <button key={ex} className={styles.pill} onClick={() => setInput(ex)}>
                {ex.length > 42 ? ex.slice(0, 42) + '…' : ex}
              </button>
            ))}
          </div>

          <div className={styles.btnRow}>
            <button
              className={styles.analyzeBtn}
              onClick={analyze}
              disabled={!input.trim() || loading}
            >
              {loading
                ? <><span className={styles.spinner} /> Analyzing your plan…</>
                : <><span>→</span> Analyze My Plan</>
              }
            </button>
            {result && (
              <>
                <button className={styles.secondaryBtn} onClick={reiterate}>
                  ↺ Refine Input
                </button>
                <button className={styles.ghostBtn} onClick={reset}>
                  Clear
                </button>
              </>
            )}
          </div>

          {error && <div className={styles.errorBox}><span>⚠</span> {error}</div>}
        </section>

        {/* ── RESULTS ── */}
        {r && (
          <section className={styles.results} ref={resultsRef}>

            {/* Before / After */}
            <div className={styles.sectionTitle}>
              <span className={styles.sectionDot} style={{ background: 'var(--accent)' }} />
              Before vs After
            </div>
            <BeforeAfter before={r.originalInput} after={r.simplified} />

            {/* Score Banner */}
            <div className={styles.sectionTitle} style={{ marginTop: 32 }}>
              <span className={styles.sectionDot} style={{ background: 'var(--score-high)' }} />
              Clarity Score
            </div>
            <div className={styles.scoreBanner}>
              <ScoreRing score={r.score} />
              <div className={styles.scoreRight}>
                <h2 className={styles.scoreTitle}>{r.score}/100 Clarity</h2>
                <p className={styles.scoreReason}>{r.scoreReason}</p>
                <div className={styles.scoreFactors}>
                  <ScoreFactor label="Goal Defined" active={r.scoreBreakdown?.hasGoal} />
                  <ScoreFactor label="Steps Present" active={r.scoreBreakdown?.hasSteps} />
                  <ScoreFactor label="Timeline Set" active={r.scoreBreakdown?.hasTimeline} />
                  <ScoreFactor label="Plan/Method" active={r.scoreBreakdown?.hasPlan} />
                </div>
                <div className={styles.scoreMath}>
                  Each factor = +25 pts &nbsp;·&nbsp; Total = {r.score}/100
                </div>
              </div>
            </div>

            {/* Structured breakdown */}
            <div className={styles.sectionTitle} style={{ marginTop: 32 }}>
              <span className={styles.sectionDot} style={{ background: 'var(--accent2)' }} />
              Structured Breakdown
            </div>
            <div className={styles.grid2}>
              <Card variant="goal" label="Goal" icon="🎯">
                <p>{r.goal}</p>
              </Card>
              <Card variant="method" label="Method / Approach" icon="⚙️">
                <p>{r.method}</p>
              </Card>
              <Card variant="timeline" label="Timeline" icon="🗓">
                <p>{r.timeline}</p>
              </Card>
              <Card variant="steps" label="Identified Steps" icon="📋">
                {r.steps?.length ? (
                  <ol className={styles.numberedList}>
                    {r.steps.map((s, i) => <li key={i}>{s}</li>)}
                  </ol>
                ) : <p className={styles.dimText}>No steps identified in the input.</p>}
              </Card>
            </div>

            {/* Missing elements + Actions */}
            <div className={styles.sectionTitle} style={{ marginTop: 24 }}>
              <span className={styles.sectionDot} style={{ background: 'var(--accent3)' }} />
              Gaps &amp; Next Steps
            </div>
            <div className={styles.grid2}>
              <Card variant="gaps" label="Missing Elements" icon="⚠️">
                <ul className={styles.bulletList}>
                  {r.gaps?.map((g, i) => <li key={i}>{g}</li>)}
                </ul>
              </Card>
              <Card variant="actions" label="Actionable Next Steps" icon="🚀">
                <ol className={styles.numberedList}>
                  {r.actions?.map((a, i) => <li key={i}>{a}</li>)}
                </ol>
              </Card>
            </div>

            {/* CTA to iterate */}
            <div className={styles.iterateCta}>
              <p>💡 Use the gaps and steps above to <strong>improve your plan</strong>, then re-analyze to watch your score climb.</p>
              <button className={styles.analyzeBtn} onClick={reiterate} style={{ marginTop: 16 }}>
                ↺ Improve &amp; Re-analyze
              </button>
            </div>

          </section>
        )}

        {/* ── HISTORY ── */}
        {history.length > 1 && (
          <section className={styles.historySection}>
            <div className={styles.sectionTitle}>
              <span className={styles.sectionDot} style={{ background: 'var(--purple)' }} />
              Session History
            </div>
            <div className={styles.historyList}>
              {history.map((h, i) => (
                <div key={h.ts} className={styles.historyItem}>
                  <span className={styles.historyText}>{h.input.slice(0, 60)}{h.input.length > 60 ? '…' : ''}</span>
                  <span className={styles.historyScore} style={{
                    color: h.score < 40 ? 'var(--score-low)' : h.score < 70 ? 'var(--score-mid)' : 'var(--score-high)'
                  }}>{h.score}/100</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className={styles.footer}>
          Built for KALNET Intern Assignment &nbsp;·&nbsp; Powered by Gemini AI
        </footer>
      </main>
    </>
  )
}
