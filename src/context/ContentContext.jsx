import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { DEFAULT_CONTENT } from '../data/defaultContent.js';

const CACHE_KEY = 'mk_portfolio_cache_v1';
const CHANNEL_NAME = 'mk_portfolio_sync';

function mergeDefaults(defaults, saved) {
  if (Array.isArray(defaults)) {
    return Array.isArray(saved) ? saved : structuredClone(defaults);
  }
  if (defaults && typeof defaults === 'object') {
    const out = {};
    const src = saved && typeof saved === 'object' ? saved : {};
    for (const k of Object.keys(defaults)) {
      out[k] = mergeDefaults(defaults[k], src[k]);
    }
    for (const k of Object.keys(src)) {
      if (!(k in out)) out[k] = src[k];
    }
    return out;
  }
  return saved === undefined ? defaults : saved;
}

function readCached() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return { version: 0, updatedAt: '', content: DEFAULT_CONTENT };
    const parsed = JSON.parse(raw);
    return {
      version: Number(parsed.version || 0),
      updatedAt: parsed.updatedAt || '',
      content: mergeDefaults(DEFAULT_CONTENT, parsed.content)
    };
  } catch {
    return { version: 0, updatedAt: '', content: DEFAULT_CONTENT };
  }
}

const ContentContext = createContext({
  content: DEFAULT_CONTENT,
  version: 0,
  updatedAt: '',
  syncing: false,
  saveContent: async () => ({}),
  resetContent: async () => ({}),
  refreshContent: async () => {}
});

export function ContentProvider({ children }) {
  const [state, setState] = useState(readCached);
  const [syncing, setSyncing] = useState(false);
  const versionRef = useRef(state.version);
  versionRef.current = state.version;
  const bcRef = useRef(null);

  const commitDoc = useCallback((doc, broadcast = false) => {
    if (!doc || !doc.content) return;
    const next = {
      version: Number(doc.version || Date.now()),
      updatedAt: doc.updatedAt || new Date().toISOString(),
      content: mergeDefaults(DEFAULT_CONTENT, doc.content)
    };
    versionRef.current = next.version;
    setState(next);
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(next));
    } catch {}
    if (broadcast && bcRef.current) {
      try {
        bcRef.current.postMessage({ type: 'content-updated', doc: next });
      } catch {}
    }
  }, []);

  const fetchFullContent = useCallback(async () => {
    try {
      const res = await fetch('/api/content', { cache: 'no-store' });
      if (!res.ok) return;
      const doc = await res.json();
      if (doc && doc.content) commitDoc(doc, false);
    } catch {}
  }, [commitDoc]);

  const checkMetaAndSync = useCallback(async () => {
    if (document.hidden) return;
    try {
      const res = await fetch('/api/content?meta=1', { cache: 'no-store' });
      if (!res.ok) return;
      const meta = await res.json();
      if (meta && Number(meta.version) && Number(meta.version) !== versionRef.current) {
        await fetchFullContent();
      }
    } catch {}
  }, [fetchFullContent]);

  useEffect(() => {
    fetchFullContent();

    if ('BroadcastChannel' in window) {
      bcRef.current = new BroadcastChannel(CHANNEL_NAME);
      bcRef.current.onmessage = ev => {
        if (ev.data?.type === 'content-updated' && ev.data.doc) {
          commitDoc(ev.data.doc, false);
        }
      };
    }

    const onStorage = ev => {
      if (ev.key === CACHE_KEY && ev.newValue) {
        try {
          const parsed = JSON.parse(ev.newValue);
          if (parsed?.content && Number(parsed.version) !== versionRef.current) {
            commitDoc(parsed, false);
          }
        } catch {}
      }
    };
    window.addEventListener('storage', onStorage);

    let es = null;
    let sseOk = true;
    try {
      if ('EventSource' in window) {
        es = new EventSource('/api/stream');
        es.addEventListener('update', ev => {
          try {
            const doc = JSON.parse(ev.data);
            commitDoc(doc, false);
          } catch {}
        });
        es.onerror = () => {
          // Close quietly if serverless function ends stream; meta polling handles updates
          if (!sseOk && es) es.close();
          sseOk = false;
        };
      }
    } catch {}

    const pollId = setInterval(checkMetaAndSync, 4500);
    const onFocus = () => checkMetaAndSync();
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);

    return () => {
      clearInterval(pollId);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
      if (bcRef.current) bcRef.current.close();
      if (es) es.close();
    };
  }, [fetchFullContent, checkMetaAndSync, commitDoc]);

  const saveContent = useCallback(async (nextContent, token) => {
    setSyncing(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch('/api/content', {
        method: 'PUT',
        headers,
        credentials: 'include',
        body: JSON.stringify({ content: nextContent })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save changes.');
      commitDoc(data, true);
      return data;
    } finally {
      setSyncing(false);
    }
  }, [commitDoc]);

  const resetContent = useCallback(async token => {
    setSyncing(true);
    try {
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch('/api/content', {
        method: 'DELETE',
        headers,
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset defaults.');
      commitDoc(data, true);
      return data;
    } finally {
      setSyncing(false);
    }
  }, [commitDoc]);

  return (
    <ContentContext.Provider
      value={{
        content: state.content,
        version: state.version,
        updatedAt: state.updatedAt,
        syncing,
        saveContent,
        resetContent,
        refreshContent: fetchFullContent
      }}
    >
      {children}
    </ContentContext.Provider>
  );
}

export const useContent = () => useContext(ContentContext);
