import { useEffect, useId, useRef, useState } from 'react';
import { shrinkImage } from '../../utils/shrinkImage.js';

const MB = 1024 * 1024;
const MAX_MB = 5;
const sizeText = (bytes) => (bytes >= MB ? `${(bytes / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

function Preview({ file, onRemove, disabled }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!file.type.startsWith('image/')) return undefined;
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  return (
    <li className="tw:flex tw:min-w-0 tw:items-center tw:gap-3 tw:rounded tw:border tw:border-gray-200 tw:p-2">
      {url ? <img src={url} alt="" className="tw:h-12 tw:w-12 tw:shrink-0 tw:rounded tw:object-cover" /> : <i className="fas fa-file-alt fa-2x text-primary tw:shrink-0" aria-hidden="true"></i>}
      <span className="tw:min-w-0 tw:flex-1">
        <span className="tw:block tw:truncate">{file.name}</span>
        <small className="text-muted">{sizeText(file.size)}</small>
      </span>
      <button type="button" className="btn btn-sm btn-outline-secondary tw:shrink-0" onClick={onRemove} disabled={disabled} aria-label={`Remove ${file.name}`}>
        <i className="fas fa-times" aria-hidden="true"></i>
      </button>
    </li>
  );
}

/** Drag and drop upload. `value` is the list of files; `onReading(true)` while photos are resized. */
export function UploadBox({ label, required, title, formats, accept, maxFiles = 1, value, onChange, onReading, error, disabled }) {
  const id = useId();
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState('');
  const shown = problem || error;
  // The list can change while files are read, so use the latest one.
  const latest = useRef(value);
  latest.current = value;
  const readings = useRef(0);

  async function shrink(files) {
    readings.current += 1;
    onReading(true);
    try {
      return await Promise.all(files.map(shrinkImage));
    } finally {
      readings.current -= 1;
      onReading(readings.current > 0);
    }
  }

  async function add(list) {
    const chosen = [...list];
    if (!chosen.length) return undefined;
    setProblem('');
    if (chosen.some((f) => !accept.split(',').includes(f.type))) return setProblem(`Only ${formats} files are allowed`);
    const files = await shrink(chosen);
    if (files.some((f) => f.size > MAX_MB * MB)) return setProblem(`Each file must be ${MAX_MB} MB or smaller`);
    const next = [...latest.current, ...files];
    if (next.length > maxFiles) setProblem(`You can attach up to ${maxFiles} file${maxFiles > 1 ? 's' : ''}`);
    latest.current = next.slice(0, maxFiles);
    return onChange(latest.current);
  }

  return (
    <div className="mb-3">
      <span className="form-label d-block">
        {label}
        {required && <span className="required" aria-hidden="true"> *</span>}
      </span>
      {value.length < maxFiles && (
        <label
          className={`upload-box${over ? ' is-over' : ''}${shown ? ' is-invalid' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            if (!disabled) add(e.dataTransfer.files);
          }}
        >
          <i className="fas fa-cloud-upload-alt" aria-hidden="true"></i>
          <span className="d-block fw-semibold mt-2">{title}</span>
          <small className="text-muted">
            {formats} (up to {MAX_MB} MB{maxFiles > 1 ? ' each' : ''})
          </small>
          <input
            type="file"
            className="visually-hidden"
            accept={accept}
            multiple={maxFiles > 1}
            disabled={disabled}
            aria-label={title}
            aria-required={required}
            aria-describedby={shown ? `${id}-error` : undefined}
            onChange={(e) => {
              // Copy first: clearing the field empties its list.
              const files = [...e.target.files];
              e.target.value = '';
              add(files);
            }}
          />
        </label>
      )}
      {value.length > 0 && (
        <ul className="list-unstyled tw:mt-2 tw:grid tw:grid-cols-1 tw:gap-2 mb-0">
          {value.map((file, i) => (
            <Preview key={`${file.name}${file.lastModified}${file.size}`} file={file} disabled={disabled} onRemove={() => onChange(value.filter((_, n) => n !== i))} />
          ))}
        </ul>
      )}
      {shown && <div id={`${id}-error`} className="text-danger small mt-1" role="alert">{shown}</div>}
    </div>
  );
}
