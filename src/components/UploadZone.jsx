import React, { useCallback, useRef, useState } from 'react'

const ALLOWED_TYPES = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'image/bmp', 'image/tiff',
])
const MAX_MB = 25

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export default function UploadZone({ file, onFile, onClear }) {
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef()

  const validate = useCallback((f) => {
    if (!f) return 'No file selected.'
    if (!ALLOWED_TYPES.has(f.type) && !f.name.match(/\.(jpe?g|png|webp|bmp|tiff?)$/i)) {
      return 'Unsupported format. Use JPG, PNG, WEBP, BMP, or TIFF.'
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      return `File too large (${formatBytes(f.size)}). Max ${MAX_MB} MB.`
    }
    return ''
  }, [])

  const handleFile = useCallback((f) => {
    const err = validate(f)
    if (err) { setError(err); return }
    setError('')
    onFile(f)
  }, [validate, onFile])

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }, [handleFile])

  const onDragOver = useCallback((e) => { e.preventDefault(); setDragOver(true) }, [])
  const onDragLeave = useCallback(() => setDragOver(false), [])
  const onInputChange = useCallback((e) => {
    const f = e.target.files[0]
    if (f) handleFile(f)
    e.target.value = ''
  }, [handleFile])

  const previewUrl = file ? URL.createObjectURL(file) : null

  if (file && previewUrl) {
    return (
      <div className="file-preview">
        <img className="file-thumb" src={previewUrl} alt="preview" />
        <div className="file-info">
          <div className="file-name">{file.name}</div>
          <div className="file-meta">
            {formatBytes(file.size)} · {file.type || 'image'}
          </div>
        </div>
        <button
          className="btn-remove"
          onClick={onClear}
          title="Remove file"
          aria-label="Remove file"
        >
          ✕
        </button>
      </div>
    )
  }

  return (
    <>
      {error && (
        <div className="error-toast" role="alert">
          <span className="error-icon">⚠️</span>
          <span className="error-msg">{error}</span>
        </div>
      )}
      <div
        className={`upload-zone${dragOver ? ' drag-over' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        role="button"
        tabIndex={0}
        aria-label="Click or drag an image to upload"
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        id="upload-zone"
      >
        <span className="upload-icon">🛡️</span>
        <p className="upload-title">
          {dragOver ? 'Drop it!' : 'Drop your image here'}
        </p>
        <p className="upload-sub">
          or <span>click to browse</span> files
        </p>
        <p className="upload-formats">JPG · PNG · WEBP · BMP · TIFF · max {MAX_MB} MB</p>
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.bmp,.tif,.tiff,image/*"
          onChange={onInputChange}
          style={{ display: 'none' }}
          aria-hidden="true"
          id="file-input"
        />
      </div>
    </>
  )
}
