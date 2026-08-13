import React, { useCallback, useState } from 'react'
import UploadZone from './components/UploadZone.jsx'
import SettingsPanel from './components/SettingsPanel.jsx'
import ProgressRing from './components/ProgressRing.jsx'
import ResultCard from './components/ResultCard.jsx'

// Use env var in production; fall back to '' (same origin) for Vercel
const API_BASE = import.meta.env.VITE_API_URL ?? ''

const STATE = {
  IDLE:       'idle',
  PROCESSING: 'processing',
  SUCCESS:    'success',
  ERROR:      'error',
}

export default function App() {
  const [file, setFile] = useState(null)
  const [strength, setStrength] = useState(0.55)
  const [aggressive, setAggressive] = useState(false)
  const [keepFormat, setKeepFormat] = useState(true)
  const [appState, setAppState] = useState(STATE.IDLE)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const isProcessing = appState === STATE.PROCESSING
  const canSubmit = file && !isProcessing

  const handleReset = useCallback(() => {
    setFile(null)
    setResult(null)
    setError('')
    setAppState(STATE.IDLE)
  }, [])

  const handleSubmit = useCallback(async () => {
    if (!file) return
    setAppState(STATE.PROCESSING)
    setError('')
    setResult(null)

    const form = new FormData()
    form.append('file', file)
    form.append('strength', String(strength))
    form.append('aggressive', aggressive ? 'true' : 'false')
    form.append('keep_format', keepFormat ? 'true' : 'false')

    try {
      const res = await fetch(`${API_BASE}/api/process`, {
        method: 'POST',
        body: form,
      })

      if (!res.ok) {
        let detail = `Server error ${res.status}`
        try {
          const data = await res.json()
          detail = data.detail ?? detail
        } catch (_) { /* ignore */ }
        throw new Error(detail)
      }

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)

      // Parse response headers for stats
      const processingMs = res.headers.get('X-Processing-Time-Ms')
      const outputBytes  = res.headers.get('X-Output-Size-Bytes')
      const inputBytes   = res.headers.get('X-Input-Size-Bytes')

      // Derive filename from Content-Disposition or default
      const cd = res.headers.get('Content-Disposition') ?? ''
      const nameMatch = cd.match(/filename="?([^";]+)"?/)
      const filename = nameMatch?.[1] ?? `cleaned.${blob.type.split('/')[1] ?? 'jpg'}`

      setResult({
        url,
        filename,
        mimeType: blob.type,
        processingMs: processingMs ? Math.round(parseFloat(processingMs)) : null,
        outputBytes: outputBytes ? parseInt(outputBytes, 10) : null,
        inputBytes: inputBytes ? parseInt(inputBytes, 10) : null,
      })
      setAppState(STATE.SUCCESS)
    } catch (err) {
      setError(err.message ?? 'Unknown error occurred.')
      setAppState(STATE.ERROR)
    }
  }, [file, strength, aggressive, keepFormat])

  return (
    <div className="app">
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <header className="header">
        <div className="container">
          <div className="header-logo">
            <div className="logo-icon" aria-hidden="true">🛡️</div>
            <span className="logo-text">WatermarkRemover.ai</span>
          </div>

          <h1 className="header-title">
            Remove <span className="highlight">Invisible</span> AI Watermarks
          </h1>

          <p className="header-sub">
            Strip metadata and disrupt hidden frequency-domain watermarks (e.g.&nbsp;
            <strong>SynthID</strong>) from your images — entirely in the cloud,
            no software to install.
          </p>

          <div className="badge-row" role="list" aria-label="Features">
            <span className="badge green" role="listitem">✓ Metadata Stripped</span>
            <span className="badge purple" role="listitem">✓ SynthID Disruption</span>
            <span className="badge cyan" role="listitem">✓ In-Memory Only</span>
            <span className="badge green" role="listitem">✓ Free Forever</span>
          </div>
        </div>
      </header>

      {/* ── Main ──────────────────────────────────────────────────────────── */}
      <main className="main-content">
        <div className="container">
          {/* Error toast */}
          {appState === STATE.ERROR && error && (
            <div className="error-toast" role="alert" aria-live="assertive">
              <span className="error-icon">⚠️</span>
              <span className="error-msg">{error}</span>
            </div>
          )}

          {/* Processing state */}
          {isProcessing && (
            <div className="card">
              <ProgressRing />
            </div>
          )}

          {/* Success state */}
          {appState === STATE.SUCCESS && result && (
            <ResultCard
              result={result}
              originalFile={file}
              onReset={handleReset}
            />
          )}

          {/* Idle / error state — show upload + settings */}
          {(appState === STATE.IDLE || appState === STATE.ERROR) && (
            <>
              {/* Upload */}
              <div className="card section-gap">
                <div className="section-title">Upload Image</div>
                <UploadZone
                  file={file}
                  onFile={setFile}
                  onClear={() => setFile(null)}
                />
              </div>

              {/* Settings */}
              <div className="card section-gap">
                <div className="section-title">Processing Options</div>
                <SettingsPanel
                  strength={strength}
                  onStrengthChange={setStrength}
                  aggressive={aggressive}
                  onAggressiveToggle={() => setAggressive((v) => !v)}
                  keepFormat={keepFormat}
                  onKeepFormatToggle={() => setKeepFormat((v) => !v)}
                  disabled={isProcessing}
                />
              </div>

              {/* Submit */}
              <button
                className="btn-process"
                onClick={handleSubmit}
                disabled={!canSubmit}
                id="process-btn"
                aria-label="Remove watermarks from image"
              >
                <span className="btn-inner">
                  <span aria-hidden="true">🛡️</span>
                  {file ? 'Remove Watermarks' : 'Select an Image First'}
                </span>
              </button>
            </>
          )}
        </div>
      </main>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="footer">
        <div className="container">
          <p className="footer-text">
            ⚠️ Watermark disruption is probabilistic — not a guaranteed SynthID kill switch.
            Advanced GPU diffusion regeneration may be more effective for hard cases.
            <br />
            Use only on content you own or have rights to process.
            <br />
            <br />
            Built with{' '}
            <a href="https://react.dev" target="_blank" rel="noreferrer">React</a>
            {' · '}
            <a href="https://fastapi.tiangolo.com" target="_blank" rel="noreferrer">FastAPI</a>
            {' · '}
            <a href="https://vercel.com" target="_blank" rel="noreferrer">Vercel</a>
          </p>
        </div>
      </footer>
    </div>
  )
}
