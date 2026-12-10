import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { handleAuth, handleContent, handleMedia, handleStream } from './server/router.js';

function portfolioApiPlugin() {
  const mount = server => {
    server.middlewares.use((req, res, next) => {
      if (!req.url || !req.url.startsWith('/api/')) return next();
      const pathname = req.url.split('?')[0];
      if (pathname === '/api/content') return handleContent(req, res);
      if (pathname === '/api/auth') return handleAuth(req, res);
      if (pathname === '/api/media') return handleMedia(req, res);
      if (pathname === '/api/stream') return handleStream(req, res);
      return next();
    });
  };
  return {
    name: 'portfolio-mongodb-api',
    configureServer: mount,
    configurePreviewServer: mount
  };
}

export default defineConfig({
  plugins: [react(), portfolioApiPlugin()]
});
