import { FileText, UploadCloud, X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { shrinkImage } from '../../utils/shrinkImage.js';

const MB = 1024 * 1024;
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
    <li className="tw:flex tw:items-center tw:gap-3 tw:rounded tw:border tw:border-gray-200 tw:p-2">
      {url ? <img src={url} alt="" className="tw:h-12 tw:w-12 tw:rounded tw:object-cover" /> : <FileText size={32} className="text-primary" aria-hidden="true" />}
      <span className="tw:min-w-0 tw:flex-1">
        <span className="tw:block tw:truncate">{file.name}</span>
        <small className="text-muted">{sizeText(file.size)}</small>
      </span>
      <button type="button" className="btn btn-sm btn-light" onClick={onRemove} disabled={disabled} aria-label={`Remove ${file.name}`}>
        <X size={18} />
      </button>
    </li>
  );
}

/** Dashed upload area with drag and drop. `value` is the list of chosen files. */
export function UploadBox({ label, required, title, formats, accept, maxFiles = 1, maxMB = 5, value, onChange, error, disabled }) {
  const id = useId();
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState('');
  const shown = problem || error;

  async function add(list) {
    const chosen = [...list];
    if (!chosen.length) return undefined;
    setProblem('');
    if (chosen.some((f) => !accept.split(',').includes(f.type))) return setProblem(`Only ${formats} files are allowed`);
    const files = await Promise.all(chosen.map(shrinkImage));
    if (files.some((f) => f.size > maxMB * MB)) return setProblem(`Each file must be ${maxMB} MB or smaller`);
    const next = [...value, ...files];
    if (next.length > maxFiles) setProblem(`You can attach up to ${maxFiles} file${maxFiles > 1 ? 's' : ''}`);
    return onChange(next.slice(0, maxFiles));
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
          <UploadCloud size={36} className="text-primary tw:mx-auto" aria-hidden="true" />
          <span className="d-block fw-semibold mt-2">{title}</span>
          <small className="text-muted">
            {formats} (up to {maxMB} MB{maxFiles > 1 ? ' each' : ''})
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
              // Copied first: clearing the field (so the same file can be chosen again) empties its list.
              const files = [...e.target.files];
              e.target.value = '';
              add(files);
            }}
          />
        </label>
      )}
      {value.length > 0 && (
        <ul className="list-unstyled tw:mt-2 tw:grid tw:gap-2 mb-0">
          {value.map((file, i) => (
            <Preview key={`${file.name}${file.lastModified}${file.size}`} file={file} disabled={disabled} onRemove={() => onChange(value.filter((_, n) => n !== i))} />
          ))}
        </ul>
      )}
      {shown && <div id={`${id}-error`} className="text-danger small mt-1" role="alert">{shown}</div>}
    </div>
  );
}
