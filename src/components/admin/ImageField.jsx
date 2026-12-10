import { useRef, useState } from 'react';

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

async function optimizeImageIfNeeded(file) {
  const isRaster = ['image/png', 'image/jpeg', 'image/webp'].includes(file.type);
  if (!isRaster || file.size <= 350 * 1024) {
    return fileToBase64(file);
  }
  const srcUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = srcUrl;
    });
    const maxW = 1600;
    const scale = img.width > maxW ? maxW / img.width : 1;
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const webp = canvas.toDataURL('image/webp', 0.86);
    if (webp.startsWith('data:image/webp')) return webp;
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(srcUrl);
  }
}

export function ImageField({
  label,
  value,
  onChange,
  defaultValue = '',
  token = '',
  acceptPdf = false,
  onOpenLibrary
}) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const handleFile = async e => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErr('');
    setBusy(true);
    try {
      let dataUrl = await optimizeImageIfNeeded(file);
      if (acceptPdf && file.name.toLowerCase().endsWith('.pdf') && dataUrl.startsWith('data:application/octet-stream;base64,')) {
        dataUrl = dataUrl.replace('data:application/octet-stream;base64,', 'data:application/pdf;base64,');
      }
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch('/api/media', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          filename: file.name,
          dataUrl
        })
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || 'Upload failed.');
      onChange(out.url);
    } catch (uploadErr) {
      setErr(uploadErr.message || 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const isPdf = acceptPdf && Boolean(value);

  return (
    <div className="adm-media">
      <div className="adm-media-head">
        <span>{label}</span>
        <div className="adm-media-btns">
          <input
            ref={inputRef}
            type="file"
            hidden
            accept={acceptPdf ? '.pdf,application/pdf' : 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml'}
            onChange={handleFile}
          />
          <button
            type="button"
            className="adm-btn-sm"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {busy ? 'Uploading...' : acceptPdf ? 'Upload CV (PDF)' : 'Upload Image'}
          </button>
          {isPdf && (
            <a className="adm-btn-sm" href={value} target="_blank" rel="noopener noreferrer">
              Preview PDF ↗
            </a>
          )}
          {onOpenLibrary && !acceptPdf && (
            <button type="button" className="adm-btn-sm" onClick={() => onOpenLibrary(onChange)}>
              Library
            </button>
          )}
          {defaultValue && value !== defaultValue && (
            <button type="button" className="adm-btn-sm ghost" onClick={() => onChange(defaultValue)}>
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="adm-media-row">
        <div className="adm-thumb">
          {value ? (
            isPdf ? (
              <span className="adm-pdf-badge">PDF</span>
            ) : (
              <img src={value} alt="" />
            )
          ) : (
            <span className="adm-empty-img">None</span>
          )}
        </div>
        <input
          type="text"
          className="adm-input"
          value={value || ''}
          placeholder="/assets/..."
          onChange={e => onChange(e.target.value)}
        />
      </div>
      {err && <div className="adm-field-err">{err}</div>}
    </div>
  );
}
