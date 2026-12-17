import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';
import { sanitizeBody } from './sanitize.js';

const MB = 1024 * 1024;

/** File type from its first bytes: the type a browser reports can be spoofed. */
function detectMime(buffer) {
  if (!buffer || buffer.length < 12) return null;
  const starts = (...bytes) => bytes.every((b, i) => buffer[i] === b);
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png';
  if (starts(0xff, 0xd8, 0xff)) return 'image/jpeg';
  if (buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  if (starts(0x00, 0x00, 0x01, 0x00)) return 'image/x-icon';
  if (buffer.toString('latin1', 0, 5) === '%PDF-') return 'application/pdf';
  return null;
}

/**
 * Reads a multipart form: a `data` field holding the form as JSON, plus files under `field`.
 * Files end up in req.files (and the first in req.file). With `required`, at least one is needed.
 */
export function formData(field, rules, { required = false } = {}) {
  const fail = (message) => ApiError.badRequest(message, [{ field, message }]);

  const parser = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: rules.maxSize, files: rules.maxFiles, fields: 5, fieldSize: 256 * 1024 },
    fileFilter: (_req, file, cb) =>
      rules.mimes.includes(file.mimetype) ? cb(null, true) : cb(fail(`Only ${rules.label} files are allowed`)),
  }).array(field, rules.maxFiles);

  return [
    (req, res, next) =>
      parser(req, res, (err) => {
        if (!(err instanceof multer.MulterError)) return next(err);
        if (err.code === 'LIMIT_FILE_SIZE') return next(fail(`Each file must be ${rules.maxSize / MB} MB or smaller`));
        if (['LIMIT_FILE_COUNT', 'LIMIT_UNEXPECTED_FILE'].includes(err.code)) return next(fail(`You can attach up to ${rules.maxFiles} file(s)`));
        return next(fail('The form could not be read. Please try again.'));
      }),
    (req, _res, next) => {
      if (req.is('multipart/form-data')) {
        try {
          req.body = sanitizeBody(JSON.parse(req.body?.data ?? '{}'));
        } catch {
          return next(ApiError.badRequest('The form could not be read. Please try again.'));
        }
      }
      req.files ??= [];
      for (const file of req.files) {
        const mime = detectMime(file.buffer);
        if (!mime || !rules.mimes.includes(mime)) return next(fail(`"${file.originalname}" is not a valid ${rules.label} file`));
        file.mimetype = mime;
      }
      if (required && !req.files.length) return next(fail('Please attach a file'));
      [req.file] = req.files;
      return next();
    },
  ];
}
