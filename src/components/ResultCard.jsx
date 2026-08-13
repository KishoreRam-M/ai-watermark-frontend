import React, { useEffect, useRef } from 'react'

function formatBytes(bytes) {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export default function ResultCard({ result, originalFile, onReset }) {
  const downloadRef = useRef()
  const { url, filename, mimeType, processingMs, outputBytes, inputBytes } = result

  // Auto-click download ref for immediate download
  useEffect(() => {
    if (downloadRef.current) downloadRef.current.click()
  }, [])

  const originalUrl = originalFile ? URL.createObjectURL(originalFile) : null

  const sizeDelta = inputBytes && outputBytes
    ? Math.round(((outputBytes - inputBytes) / inputBytes) * 100)
    : null

  return (
    <div className="card result-card" role="region" aria-label="Processing result">
      <div className="result-header">
        <div className="result-icon" aria-hidden="true">✓</div>
        <div>
          <div className="result-title">Watermark Disrupted!</div>
          <div className="result-sub">Metadata stripped · Frequency patterns disrupted</div>
        </div>
      </div>

      {/* Before / After preview */}
      {(originalUrl || url) && (
        <div className="preview-row">
          {originalUrl && (
            <div className="preview-item">
              <span className="preview-tag">🔴 Before</span>
              <img
                className="preview-img"
                src={originalUrl}
                alt="Original image before processing"
              />
            </div>
          )}
          <div className="preview-item">
            <span className="preview-tag">🟢 After</span>
            <img
              className="preview-img"
              src={url}
              alt="Processed image after watermark removal"
            />
          </div>
        </div>
      )}

      {/* Stats chips */}
      <div className="stats-row" role="list" aria-label="Processing statistics">
        {processingMs != null && (
          <div className="stat-chip" role="listitem">
            <span className="icon">⚡</span>
            {processingMs} ms
          </div>
        )}
        {inputBytes != null && (
          <div className="stat-chip" role="listitem">
            <span className="icon">📥</span>
            {formatBytes(inputBytes)}
          </div>
        )}
        {outputBytes != null && (
          <div className="stat-chip" role="listitem">
            <span className="icon">📤</span>
            {formatBytes(outputBytes)}
          </div>
        )}
        {sizeDelta != null && (
          <div className="stat-chip" role="listitem">
            <span className="icon">{sizeDelta <= 0 ? '📉' : '📈'}</span>
            {sizeDelta > 0 ? '+' : ''}{sizeDelta}%
          </div>
        )}
        <div className="stat-chip" role="listitem">
          <span className="icon">🔒</span>
          Metadata stripped
        </div>
      </div>

      {/* Hidden auto-download anchor */}
      <a
        ref={downloadRef}
        href={url}
        download={filename}
        style={{ display: 'none' }}
        aria-hidden="true"
      />

      {/* Visible download button */}
      <a
        href={url}
        download={filename}
        className="btn-download"
        id="download-btn"
        aria-label={`Download processed image: ${filename}`}
      >
        <span>⬇️</span>
        Download Cleaned Image
      </a>

      <button
        className="btn-new"
        onClick={onReset}
        id="process-another-btn"
        aria-label="Process another image"
      >
        Process Another Image
      </button>
    </div>
  )
}
