import React, { useEffect, useState } from 'react'

const RADIUS = 48
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const STAGES = [
  { label: 'Stripping metadata…',   pct: 20 },
  { label: 'Applying Gaussian noise…', pct: 45 },
  { label: 'FFT frequency disruption…', pct: 65 },
  { label: 'Re-encoding image…',    pct: 85 },
  { label: 'Finalising…',           pct: 95 },
]

export default function ProgressRing() {
  const [stageIdx, setStageIdx] = useState(0)
  const [pct, setPct] = useState(5)

  useEffect(() => {
    // Animate through stages
    const timers = []
    let delay = 0
    STAGES.forEach((stage, i) => {
      const t = setTimeout(() => {
        setStageIdx(i)
        setPct(stage.pct)
      }, delay)
      timers.push(t)
      // Spread them out: first stages faster, last one slow
      delay += i === 0 ? 600 : i < 3 ? 1200 : 2200
    })
    return () => timers.forEach(clearTimeout)
  }, [])

  const offset = CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE

  return (
    <div className="progress-ring-wrap" role="status" aria-live="polite" aria-label="Processing image">
      <svg
        className="progress-ring-svg"
        width="120"
        height="120"
        viewBox="0 0 120 120"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9b6dff" />
            <stop offset="100%" stopColor="#2dd4bf" />
          </linearGradient>
        </defs>
        <circle
          className="progress-ring-track"
          strokeWidth="8"
          cx="60"
          cy="60"
          r={RADIUS}
        />
        <circle
          className="progress-ring-bar"
          strokeWidth="8"
          cx="60"
          cy="60"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
        <text
          x="60"
          y="65"
          textAnchor="middle"
          fontSize="14"
          fontWeight="600"
          fill="#9b6dff"
          transform="rotate(90, 60, 60)"
          fontFamily="JetBrains Mono, monospace"
        >
          {pct}%
        </text>
      </svg>

      <div className="progress-label">Processing…</div>
      <div className="progress-text">{STAGES[stageIdx]?.label}</div>
    </div>
  )
}
