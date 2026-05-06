// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import AstroPWA from '@vite-pwa/astro';

// https://astro.build/config
export default defineConfig({
  site: 'https://shompaa.github.io',
  base: '/amai-production',
  output: 'static',
  integrations: [
    react(),
    AstroPWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Amai Repostería',
        short_name: 'Amai',
        description: 'Gestión de pedidos de repostería',
        theme_color: '#ec4899',
        background_color: '#f9fafb',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/amai-production/',
        scope: '/amai-production/',
        icons: [
          { src: '/amai-production/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/amai-production/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        navigateFallback: '/amai-production/',
        globPatterns: ['**/*.{css,js,html,svg,png,ico,woff2}'],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});