import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

function staticAssetCacheHeaders(): Plugin {
  const applyHeaders = (
    req: {url?: string},
    res: {setHeader: (name: string, value: string) => void},
    next: () => void,
  ) => {
    const url = (req.url || '').split('?')[0];
    if (url.startsWith('/optimized/') || url.startsWith('/fonts/')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else if (/\.(webp|avif|png|jpe?g|svg|woff2?)$/i.test(url)) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
    }
    next();
  };

  return {
    name: 'static-asset-cache-headers',
    configureServer(server) {
      server.middlewares.use(applyHeaders);
    },
    configurePreviewServer(server) {
      server.middlewares.use(applyHeaders);
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), staticAssetCacheHeaders()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
