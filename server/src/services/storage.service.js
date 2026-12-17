/**
 * Where uploaded files live. Cloudinary when its keys are set (always in production); otherwise, in
 * development, a folder on this computer so the whole system can be used before the account exists.
 * Private files (invoices, service photographs) are only reachable through short-lived signed links.
 */
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { cloudinary } from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { DATA_DIR } from '../config/localMongo.js';
import { logger } from '../config/logger.js';
import { API_PREFIX } from '../constants/index.js';
import { ApiError } from '../utils/ApiError.js';

const ROOT = process.env.UPLOADS_DIR ? path.resolve(process.env.UPLOADS_DIR) : path.join(DATA_DIR, 'uploads');
export const PUBLIC_DIR = path.join(ROOT, 'public');
const PRIVATE_DIR = path.join(ROOT, 'private');
export const PUBLIC_UPLOADS_PATH = '/uploads';

const LINK_TTL_MS = 10 * 60 * 1000;
const UPLOAD_TIMEOUT_MS = 60_000;
const EXTENSIONS = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/x-icon': 'ico', 'application/pdf': 'pdf' };

const cleanName = (name = '') =>
  // Browsers send the file name as UTF-8 bytes, which multer reads as latin1.
  Buffer.from(name, 'latin1').toString('utf8').replace(/[^\p{L}\p{N}._ ()-]/gu, '').trim().slice(-120);

function cloudinaryUpload(buffer, options) {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ timeout: UPLOAD_TIMEOUT_MS, ...options }, (err, result) => (err ? reject(err) : resolve(result)))
      .end(buffer);
  });
}

async function storeInCloudinary(file, { folder, access, maxWidth }) {
  const isImage = file.mimetype !== 'application/pdf';
  const ext = EXTENSIONS[file.mimetype];
  const id = crypto.randomUUID();
  const result = await cloudinaryUpload(file.buffer, {
    folder: `${env.CLOUDINARY_FOLDER}/${folder}`,
    // Cloudinary keeps the extension as part of a "raw" file's id.
    public_id: isImage ? id : `${id}.${ext}`,
    resource_type: isImage ? 'image' : 'raw',
    type: access === 'private' ? 'authenticated' : 'upload',
    ...(isImage && ext !== 'ico' && { transformation: [{ width: maxWidth, height: maxWidth, crop: 'limit' }] }),
  });
  return {
    url: access === 'private' ? '' : result.secure_url,
    publicId: result.public_id,
    provider: 'cloudinary',
    resourceType: result.resource_type,
    format: result.format ?? ext,
  };
}

async function storeLocally(file, { folder, access }) {
  const ext = EXTENSIONS[file.mimetype];
  const publicId = `${folder}/${crypto.randomUUID()}.${ext}`;
  const target = path.join(access === 'private' ? PRIVATE_DIR : PUBLIC_DIR, publicId);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, file.buffer);
  return {
    url: access === 'private' ? '' : `${PUBLIC_UPLOADS_PATH}/${publicId}`,
    publicId,
    provider: 'local',
    resourceType: ext === 'pdf' ? 'raw' : 'image',
    format: ext,
  };
}

/** Stores one checked upload (middlewares/upload.js) and returns the asset to save on the record. */
export async function storeFile(file, { folder, access = 'public', maxWidth = 1600 }) {
  if (!env.cloudinaryEnabled && env.isProduction) throw ApiError.unavailable('File storage is not configured');
  try {
    const stored = await (env.cloudinaryEnabled ? storeInCloudinary : storeLocally)(file, { folder, access, maxWidth });
    return { ...stored, access, name: cleanName(file.originalname), mime: file.mimetype, bytes: file.size };
  } catch (err) {
    logger.error('File upload failed', { error: err?.message ?? String(err), code: err?.http_code });
    throw new ApiError(502, 'The file could not be uploaded. Please try again.');
  }
}

/** Stores several files; if one fails, those already stored are removed again. */
export async function storeFiles(files, options) {
  const results = await Promise.allSettled(files.map((file) => storeFile(file, options)));
  const failed = results.find((r) => r.status === 'rejected');
  const stored = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  if (!failed) return stored;
  await removeAssets(stored);
  throw failed.reason;
}

function localPath({ publicId, access }) {
  const base = access === 'private' ? PRIVATE_DIR : PUBLIC_DIR;
  const target = path.resolve(base, publicId);
  if (!target.startsWith(base + path.sep)) throw ApiError.notFound('File not found');
  return target;
}
export const readLocalAsset = (asset) => fs.readFile(localPath(asset));

/** Best effort: a file left behind must never fail the request that replaced it. */
export async function removeAsset(asset) {
  if (!asset?.publicId) return;
  try {
    if (asset.provider === 'cloudinary') {
      if (!env.cloudinaryEnabled) return;
      await cloudinary.uploader.destroy(asset.publicId, {
        resource_type: asset.resourceType || 'image',
        type: asset.access === 'private' ? 'authenticated' : 'upload',
        invalidate: true,
      });
    } else if (asset.provider === 'local') {
      await fs.rm(localPath(asset), { force: true });
    }
  } catch (err) {
    logger.warn('Could not remove a stored file', { publicId: asset.publicId, error: err?.message });
  }
}
export const removeAssets = (assets = []) => Promise.all(assets.map(removeAsset));

const fileKey = crypto.createHmac('sha256', env.JWT_ACCESS_SECRET).update('private-file-links-v1').digest();
const mac = (payload) => crypto.createHmac('sha256', fileKey).update(payload).digest('base64url');

/** Link to a private file that works for 10 minutes. Public files keep their normal URL. */
export function assetLink(asset) {
  if (!asset?.publicId) return '';
  if (asset.access !== 'private') return asset.url;
  const expiresAt = Date.now() + LINK_TTL_MS;
  if (asset.provider === 'cloudinary') {
    if (!env.cloudinaryEnabled) return '';
    return cloudinary.utils.private_download_url(asset.publicId, asset.resourceType === 'raw' ? '' : asset.format, {
      resource_type: asset.resourceType,
      type: 'authenticated',
      expires_at: Math.floor(expiresAt / 1000),
      attachment: false,
    });
  }
  const payload = Buffer.from(JSON.stringify({ id: asset.publicId, m: asset.mime, n: asset.name, e: expiresAt })).toString('base64url');
  return `${API_PREFIX}/files/${payload}.${mac(payload)}`;
}

/** Checks a link made by assetLink and returns the file it points to. */
export function openLink(token) {
  const [payload = '', signature = ''] = String(token).split('.');
  const expected = Buffer.from(mac(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) throw ApiError.notFound('File not found');
  const { id, m, n, e } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  if (Date.now() > e) throw new ApiError(410, 'This link has expired. Reopen the record to get a new one.');
  return { file: localPath({ publicId: id, access: 'private' }), mime: m, name: n };
}

/** A private file as the admin panel sees it: a working link, never the storage ids. */
export const presentPrivateAsset = (asset) =>
  asset?.publicId ? { url: assetLink(asset), name: asset.name, mime: asset.mime, bytes: asset.bytes } : null;
