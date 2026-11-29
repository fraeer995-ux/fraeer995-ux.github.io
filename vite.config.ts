import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';

const repoRoot = path.dirname(fileURLToPath(import.meta.url));
const portfolioRoot = path.resolve(repoRoot, 'portfolio');
const bundleDir = path.resolve(repoRoot, 'assets', 'bundle');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

const ROOT_STATIC_PREFIXES = ['/assets/', '/content/', '/demos/'];

function attachRootStaticMiddleware(
  middlewares: { use: (handler: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void },
) {
  middlewares.use(async (req, res, next) => {
    const rawUrl = req.url;
    if (!rawUrl) {
      next();
      return;
    }

    let pathname: string;
    try {
      const parsed = new URL(rawUrl, 'http://localhost');
      pathname = decodeURIComponent(parsed.pathname).replaceAll('\\', '/');
    } catch {
      next();
      return;
    }

    if (!ROOT_STATIC_PREFIXES.some((prefix) => pathname === prefix.slice(0, -1) || pathname.startsWith(prefix))) {
      next();
      return;
    }

    if (pathname.split('/').some((part) => part.startsWith('.'))) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }

    try {
      let filePath = path.resolve(repoRoot, `.${pathname}`);
      if (!filePath.startsWith(repoRoot + path.sep)) {
        res.statusCode = 403;
        res.end('Forbidden');
        return;
      }

      const info = await fsp.stat(filePath);
      if (info.isDirectory()) {
        if (!pathname.endsWith('/')) {
          res.statusCode = 302;
          res.setHeader('Location', `${pathname}/`);
          res.end();
          return;
        }
        filePath = path.join(filePath, 'index.html');
      }

      const resolved = await fsp.realpath(filePath);
      if (!resolved.startsWith(repoRoot + path.sep)) {
        res.statusCode = 403;
        res.end('Forbidden');
        return;
      }

      const data = await fsp.readFile(resolved);
      const ext = path.extname(resolved).toLowerCase();
      res.statusCode = 200;
      res.setHeader('Content-Type', MIME_TYPES[ext] ?? 'application/octet-stream');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.end(data);
    } catch {
      next();
    }
  });
}

function serveRootStaticPlugin(): Plugin {
  return {
    name: 'serve-root-static-assets',
    configureServer(server) {
      attachRootStaticMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachRootStaticMiddleware(server.middlewares);
    },
  };
}

function cleanBundleAssetsPlugin(): Plugin {
  let isBuild = false;
  return {
    name: 'clean-bundle-assets',
    configResolved(config) {
      isBuild = config.command === 'build';
    },
    buildStart() {
      if (isBuild && fs.existsSync(bundleDir)) {
        fs.rmSync(bundleDir, { recursive: true, force: true });
      }
    },
  };
}

export default defineConfig({
  root: portfolioRoot,
  base: './',
  publicDir: false,
  plugins: [react(), tailwindcss(), serveRootStaticPlugin(), cleanBundleAssetsPlugin()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true,
  },
  build: {
    outDir: repoRoot,
    emptyOutDir: false,
    assetsDir: 'assets/bundle',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-motion': ['gsap', '@gsap/react', 'motion', 'lenis'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
});
