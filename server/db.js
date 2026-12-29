import crypto from 'node:crypto';
import { Binary, MongoClient, ObjectId } from 'mongodb';
import { loadEnv } from './env.js';
import { DEFAULT_CONTENT } from '../src/data/defaultContent.js';

loadEnv();

const DB_NAME = 'muhammedk_portfolio';
const CONTENT_ID = 'portfolio_live';
const AUTH_ID = 'admin_auth';

function getMongoUri() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not configured in environment variables.');
  return uri;
}

export async function getDb() {
  if (!globalThis.__mkMongoClientPromise) {
    const client = new MongoClient(getMongoUri(), {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000
    });
    globalThis.__mkMongoClientPromise = client.connect().catch(err => {
      globalThis.__mkMongoClientPromise = null;
      throw err;
    });
  }
  const client = await globalThis.__mkMongoClientPromise;
  return client.db(DB_NAME);
}

function mergeWithDefaults(defaults, saved) {
  if (Array.isArray(defaults)) {
    return Array.isArray(saved) ? saved : structuredClone(defaults);
  }
  if (defaults && typeof defaults === 'object') {
    const out = {};
    const src = saved && typeof saved === 'object' ? saved : {};
    for (const key of Object.keys(defaults)) {
      out[key] = mergeWithDefaults(defaults[key], src[key]);
    }
    for (const key of Object.keys(src)) {
      if (!(key in out)) out[key] = src[key];
    }
    return out;
  }
  return saved === undefined ? defaults : saved;
}

export async function getContentDoc() {
  const db = await getDb();
  const col = db.collection('site_content');
  let doc = await col.findOne({ _id: CONTENT_ID });
  if (!doc) {
    const now = Date.now();
    doc = {
      _id: CONTENT_ID,
      version: now,
      updatedAt: new Date(now).toISOString(),
      content: structuredClone(DEFAULT_CONTENT)
    };
    await col.insertOne(doc);
  }
  return {
    version: doc.version || 1,
    updatedAt: doc.updatedAt || new Date().toISOString(),
    content: mergeWithDefaults(DEFAULT_CONTENT, doc.content)
  };
}

export async function getContentMeta() {
  const db = await getDb();
  const col = db.collection('site_content');
  const doc = await col.findOne({ _id: CONTENT_ID }, { projection: { version: 1, updatedAt: 1 } });
  if (!doc) {
    const full = await getContentDoc();
    return { version: full.version, updatedAt: full.updatedAt };
  }
  return { version: doc.version || 1, updatedAt: doc.updatedAt || '' };
}

export async function saveContentDoc(content) {
  const db = await getDb();
  const col = db.collection('site_content');
  const now = Date.now();
  const merged = mergeWithDefaults(DEFAULT_CONTENT, content);
  const updatedAt = new Date(now).toISOString();
  await col.updateOne(
    { _id: CONTENT_ID },
    { $set: { version: now, updatedAt, content: merged } },
    { upsert: true }
  );
  return { version: now, updatedAt, content: merged };
}

export async function resetContentDoc() {
  return saveContentDoc(structuredClone(DEFAULT_CONTENT));
}

export async function saveMediaAsset({ buffer, contentType, filename }) {
  const db = await getDb();
  const col = db.collection('media');
  const id = new ObjectId();
  await col.insertOne({
    _id: id,
    filename: String(filename || 'upload').slice(0, 120),
    contentType,
    size: buffer.length,
    data: new Binary(buffer),
    createdAt: new Date().toISOString()
  });
  return { id: id.toHexString(), url: `/api/media?id=${id.toHexString()}`, contentType, size: buffer.length };
}

export async function listMediaAssets() {
  const db = await getDb();
  const docs = await db
    .collection('media')
    .find({}, { projection: { filename: 1, contentType: 1, size: 1, createdAt: 1 } })
    .sort({ createdAt: -1 })
    .limit(40)
    .toArray();
  return docs.map(d => ({
    id: d._id.toHexString(),
    url: `/api/media?id=${d._id.toHexString()}`,
    filename: d.filename,
    contentType: d.contentType,
    size: d.size,
    createdAt: d.createdAt
  }));
}

export async function getMediaById(id) {
  if (!ObjectId.isValid(id)) return null;
  const db = await getDb();
  const doc = await db.collection('media').findOne({ _id: new ObjectId(id) });
  if (!doc || !doc.data) return null;
  const buf = Buffer.isBuffer(doc.data) ? doc.data : Buffer.from(doc.data.buffer || doc.data.value(true));
  return { contentType: doc.contentType || 'application/octet-stream', buffer: buf, filename: doc.filename || 'file' };
}

export async function deleteMediaById(id) {
  if (!ObjectId.isValid(id)) return false;
  const db = await getDb();
  const r = await db.collection('media').deleteOne({ _id: new ObjectId(id) });
  return r.deletedCount > 0;
}

function hashPassword(password, salt) {
  return crypto.scryptSync(String(password), salt, 32).toString('hex');
}

function safeEqualHex(a, b) {
  const ba = Buffer.from(a, 'utf8');
  const bb = Buffer.from(b, 'utf8');
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

export async function hasAdminPasswordConfig() {
  loadEnv();
  try {
    const db = await getDb();
    const record = await db.collection('settings').findOne({ _id: AUTH_ID });
    if (record && record.hash && record.salt) return true;
  } catch {
    // Ignore DB lookup errors and check environment configuration
  }
  return Boolean(process.env.ADMIN_PASSWORD);
}

export async function verifyAdminPassword(password) {
  loadEnv();
  const candidate = String(password || '');
  if (!candidate) return false;
  try {
    const db = await getDb();
    const record = await db.collection('settings').findOne({ _id: AUTH_ID });
    if (record && record.hash && record.salt) {
      return safeEqualHex(hashPassword(candidate, record.salt), record.hash);
    }
  } catch {
    // Fall back to environment password if settings read fails
  }
  const envPwd = process.env.ADMIN_PASSWORD || '';
  if (!envPwd) return false;
  const a = Buffer.from(candidate, 'utf8');
  const b = Buffer.from(envPwd, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function updateAdminPassword(currentPassword, newPassword) {
  const ok = await verifyAdminPassword(currentPassword);
  if (!ok) return { ok: false, error: 'Current password is incorrect.' };
  if (String(newPassword || '').length < 6) {
    return { ok: false, error: 'New password must be at least 6 characters.' };
  }
  const db = await getDb();
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = hashPassword(newPassword, salt);
  await db.collection('settings').updateOne(
    { _id: AUTH_ID },
    { $set: { salt, hash, updatedAt: new Date().toISOString() } },
    { upsert: true }
  );
  return { ok: true };
}
