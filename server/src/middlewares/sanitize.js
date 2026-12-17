import mongoSanitize from 'express-mongo-sanitize';
import { FilterXSS } from 'xss';

/** Strips HTML tags from submitted text. A plain "<" or "&" is kept. */
const plainText = new FilterXSS({
  whiteList: {},
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style', 'iframe', 'object'],
  escapeHtml: (html) => html,
});

const SAFE_LINK = /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i;

/** Article bodies from the blog editor: only the formatting the editor offers. */
const richText = new FilterXSS({
  whiteList: {
    p: [], br: [], hr: [], h2: [], h3: [], h4: [], strong: [], b: [], em: [], i: [], u: [], s: [],
    ul: [], ol: ['start'], li: [], blockquote: [], code: [], pre: [], a: ['href', 'target', 'rel'],
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style', 'iframe', 'object'],
  onTagAttr(tag, name, value) {
    if (tag !== 'a') return undefined;
    if (name === 'href') return SAFE_LINK.test(value.trim()) ? undefined : '';
    if (name === 'target') return 'target="_blank"';
    if (name === 'rel') return 'rel="noopener noreferrer"';
    return undefined;
  },
});

// Secrets are hashed, never rendered: filtering them would silently change the password.
const SECRET_KEYS = new Set(['password', 'currentPassword', 'newPassword', 'confirmPassword']);
// The article body, which keeps its formatting.
const RICH_KEYS = new Set(['content']);

function clean(value) {
  if (typeof value === 'string') return plainText.process(value);
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (RICH_KEYS.has(key) && typeof value[key] === 'string') value[key] = richText.process(value[key]);
      else if (!SECRET_KEYS.has(key)) value[key] = clean(value[key]);
    }
  }
  return value;
}

/** Removes HTML and MongoDB operators from a request body. Also used on multipart bodies (upload.js). */
export function sanitizeBody(body) {
  if (!body || typeof body !== 'object') return body;
  return clean(mongoSanitize.sanitize(body, { replaceWith: '_' }));
}

export function bodySanitizer(req, _res, next) {
  req.body = sanitizeBody(req.body);
  next();
}
