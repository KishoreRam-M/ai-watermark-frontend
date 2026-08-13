import React from 'react'

export default function SettingsPanel({
  strength,
  onStrengthChange,
  aggressive,
  onAggressiveToggle,
  keepFormat,
  onKeepFormatToggle,
  disabled,
}) {
  // Compute fill % for slider CSS custom property
  const fillPct = `${Math.round(strength * 100)}%`

  return (
    <div className="settings-grid">
      {/* Strength slider */}
      <div className="setting-group">
        <label htmlFor="strength-slider" className="setting-label">
          Disruption Strength
          <span className="hint">— higher = more aggressive watermark disruption</span>
        </label>
        <div className="slider-wrapper">
          <input
            id="strength-slider"
            type="range"
            className="slider"
            min={0}
            max={1}
            step={0.01}
            value={strength}
            onChange={(e) => onStrengthChange(parseFloat(e.target.value))}
            disabled={disabled}
            style={{ '--fill': fillPct }}
            aria-valuemin={0}
            aria-valuemax={1}
            aria-valuenow={strength}
            aria-label="Disruption strength"
          />
          <span className="slider-value">{strength.toFixed(2)}</span>
        </div>
      </div>

      {/* Aggressive mode toggle */}
      <div
        className={`toggle-row${aggressive ? ' active' : ''}`}
        onClick={() => !disabled && onAggressiveToggle()}
        role="switch"
        aria-checked={aggressive}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => e.key === 'Enter' && !disabled && onAggressiveToggle()}
        id="aggressive-toggle"
        aria-label="Aggressive mode toggle"
      >
        <div className="toggle-label">
          <span className="toggle-title">⚡ Aggressive Mode</span>
          <span className="toggle-desc">
            Stronger noise, unsharp mask & JPEG re-encode. May reduce quality slightly.
          </span>
        </div>
        <div className="toggle-switch" aria-hidden="true" />
      </div>

      {/* Keep format toggle */}
      <div
        className={`toggle-row${keepFormat ? ' active' : ''}`}
        onClick={() => !disabled && onKeepFormatToggle()}
        role="switch"
        aria-checked={keepFormat}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => e.key === 'Enter' && !disabled && onKeepFormatToggle()}
        id="keep-format-toggle"
        aria-label="Keep original format toggle"
      >
        <div className="toggle-label">
          <span className="toggle-title">🎨 Keep Original Format</span>
          <span className="toggle-desc">
            Preserve PNG / WebP. When off, always outputs high-quality JPEG.
          </span>
        </div>
        <div className="toggle-switch" aria-hidden="true" />
      </div>
    </div>
  )
}
