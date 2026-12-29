import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE_DIR = path.dirname(fileURLToPath(import.meta.url));
const loadedKeys = new Set();
let lastLoadedPath = '';
let lastMtimeMs = -1;

function findEnvPath() {
  const candidates = [
    path.resolve(FILE_DIR, '../.env'),
    path.resolve(process.cwd(), '.env')
  ];
  return candidates.find(p => fs.existsSync(p)) || '';
}

export function loadEnv() {
  const envPath = findEnvPath();
  if (!envPath) return;

  let mtimeMs = 0;
  try {
    mtimeMs = fs.statSync(envPath).mtimeMs;
  } catch {
    return;
  }
  if (envPath === lastLoadedPath && mtimeMs === lastMtimeMs) return;

  lastLoadedPath = envPath;
  lastMtimeMs = mtimeMs;

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key] || loadedKeys.has(key)) {
      process.env[key] = val;
      loadedKeys.add(key);
    }
  }
}
