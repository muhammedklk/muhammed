import {
  deleteMediaById,
  getContentDoc,
  getContentMeta,
  getMediaById,
  listMediaAssets,
  resetContentDoc,
  saveContentDoc,
  saveMediaAsset,
  updateAdminPassword,
  hasAdminPasswordConfig,
  verifyAdminPassword
} from './db.js';
import {
  clearAuthCookie,
  createSessionToken,
  isRequestAuthorized,
  setAuthCookie
} from './auth.js';
import { addSseClient, broadcastContentUpdate } from './events.js';

const MAX_BODY_BYTES = 6 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'application/pdf'
]);

export function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) throw new Error('Payload too large (max 6 MB).');
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function getQuery(req) {
  const u = new URL(req.url || '/', 'http://localhost');
  return u.searchParams;
}

export async function handleContent(req, res) {
  try {
    const query = getQuery(req);
    if (req.method === 'GET') {
      if (query.get('meta') === '1') {
        const meta = await getContentMeta();
        return sendJson(res, 200, meta);
      }
      const doc = await getContentDoc();
      return sendJson(res, 200, doc);
    }

    if (!isRequestAuthorized(req)) {
      return sendJson(res, 401, { error: 'Unauthorized. Please log in to Admin.' });
    }

    if (req.method === 'PUT' || req.method === 'POST') {
      const body = await readJsonBody(req);
      const nextContent = body.content || body;
      const saved = await saveContentDoc(nextContent);
      broadcastContentUpdate(saved);
      return sendJson(res, 200, saved);
    }

    if (req.method === 'DELETE') {
      const saved = await resetContentDoc();
      broadcastContentUpdate(saved);
      return sendJson(res, 200, saved);
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Server error' });
  }
}

export async function handleAuth(req, res) {
  try {
    if (req.method === 'GET') {
      return sendJson(res, 200, { authenticated: isRequestAuthorized(req) });
    }

    if (req.method === 'DELETE') {
      clearAuthCookie(res);
      return sendJson(res, 200, { authenticated: false });
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      if (body.action === 'change_password') {
        if (!isRequestAuthorized(req)) {
          return sendJson(res, 401, { error: 'Unauthorized.' });
        }
        const out = await updateAdminPassword(body.currentPassword, body.newPassword);
        if (!out.ok) return sendJson(res, 400, { error: out.error });
        return sendJson(res, 200, { ok: true });
      }

      const valid = await verifyAdminPassword(body.password);
      if (!valid) {
        const configured = await hasAdminPasswordConfig();
        if (!configured) {
          return sendJson(res, 500, {
            error: 'Admin password is not configured on this server. Set ADMIN_PASSWORD in .env or host Environment Variables.'
          });
        }
        return sendJson(res, 401, { error: 'Invalid admin password.' });
      }
      const token = createSessionToken();
      setAuthCookie(res, token);
      return sendJson(res, 200, { authenticated: true, token });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Auth error' });
  }
}

export async function handleMedia(req, res) {
  try {
    const query = getQuery(req);

    if (req.method === 'GET') {
      const id = query.get('id');
      if (query.get('list') === '1') {
        if (!isRequestAuthorized(req)) return sendJson(res, 401, { error: 'Unauthorized.' });
        const list = await listMediaAssets();
        return sendJson(res, 200, { items: list });
      }
      if (!id) return sendJson(res, 400, { error: 'Missing media id' });
      const file = await getMediaById(id);
      if (!file) return sendJson(res, 404, { error: 'Media not found' });
      const safeName = String(file.filename || 'file').replace(/["\r\n]/g, '_');
      res.statusCode = 200;
      res.setHeader('Content-Type', file.contentType);
      res.setHeader('Content-Disposition', `${query.get('dl') === '1' ? 'attachment' : 'inline'}; filename="${safeName}"`);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.end(file.buffer);
      return;
    }

    if (!isRequestAuthorized(req)) {
      return sendJson(res, 401, { error: 'Unauthorized.' });
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      let { contentType, base64, dataUrl, filename } = body;
      if (dataUrl && typeof dataUrl === 'string') {
        const m = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
        if (!m) return sendJson(res, 400, { error: 'Invalid data URL.' });
        contentType = m[1];
        base64 = m[2];
      }
      if (contentType === 'application/octet-stream' && String(filename || '').toLowerCase().endsWith('.pdf')) {
        contentType = 'application/pdf';
      }
      if (!contentType || !ALLOWED_MIME.has(contentType)) {
        return sendJson(res, 400, { error: 'Unsupported file type. Use PNG, JPG, WebP, GIF, SVG, or PDF.' });
      }
      if (!base64 || typeof base64 !== 'string') {
        return sendJson(res, 400, { error: 'Missing file payload.' });
      }
      let buffer = Buffer.from(base64, 'base64');
      if (buffer.length > 4.2 * 1024 * 1024) {
        return sendJson(res, 413, { error: 'File exceeds 4.2 MB limit.' });
      }
      if (contentType === 'image/svg+xml') {
        const cleanSvg = buffer
          .toString('utf8')
          .replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '');
        buffer = Buffer.from(cleanSvg, 'utf8');
      }
      const saved = await saveMediaAsset({ buffer, contentType, filename });
      return sendJson(res, 200, saved);
    }

    if (req.method === 'DELETE') {
      const id = query.get('id');
      if (!id) return sendJson(res, 400, { error: 'Missing media id' });
      const deleted = await deleteMediaById(id);
      return sendJson(res, 200, { deleted });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Media error' });
  }
}

export function handleStream(req, res) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.write('retry: 4000\n\n');
  addSseClient(res);
  const keepAlive = setInterval(() => {
    try { res.write(': ping\n\n'); } catch {}
  }, 20000);
  res.on('close', () => clearInterval(keepAlive));
}
