import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.svg', 'assets/textures/*.png'],
      manifest: {
        name: 'The Burning Truth',
        short_name: 'Burning Truth',
        description: 'A location-based treasure hunt through Scarborough.',
        theme_color: '#2b1d12',
        background_color: '#f3ead9',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: '/icons/icon-192.svg', sizes: '192x192', type: 'image/svg+xml' },
          { src: '/icons/icon-512.svg', sizes: '512x512', type: 'image/svg+xml' },
          { src: '/icons/icon-maskable.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,woff2}'],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: Number(process.env.PORT) || 5173,
    proxy: {
      // Dev only — in production one Fastify process serves both this build and /api.
      '/api': {
        // 127.0.0.1, not localhost: Fastify binds 0.0.0.0 (IPv4), but "localhost"
        // can resolve to ::1 first on some setups and the proxy would ECONNREFUSED.
        target: `http://127.0.0.1:${process.env.SERVER_PORT || 8787}`,
        changeOrigin: true,
      },
    },
  },
});
