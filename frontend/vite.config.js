import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        id: '/',
        name: 'Lumify Finance',
        short_name: 'Lumify',
        description: 'Kelola keuangan multi m-banking: catat, lacak lokasi, dan pantau saldo tiap rekening.',
        lang: 'id',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        categories: ['finance', 'productivity'],
        background_color: '#0A0A0A',
        theme_color: '#FF5500',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Riwayat', short_name: 'Riwayat', url: '/history', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
          { name: 'Dompet', short_name: 'Dompet', url: '/accounts', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
        ],
      },
      workbox: {
        cleanupOutdatedCaches: true,
        // Rute API & login Firebase tidak boleh dijawab dengan index.html dari cache
        navigateFallbackDenylist: [/^\/api\//, /^\/__\//],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 } },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  server: {
    port: 5173,
    // Port 4100: port 4000 sering dipakai proyek lain di laptop ini. Ubah lewat VITE_API_PROXY bila perlu.
    proxy: { '/api': process.env.VITE_API_PROXY || 'http://127.0.0.1:4100' },
  },
})
