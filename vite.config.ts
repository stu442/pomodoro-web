import path from "path"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      minify: false,
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      strategies: 'injectManifest',
      srcDir: 'public',
      filename: 'sw.js',
      // Only include lightweight, always-needed assets in precache.
      // Large assets (sounds, 3d models, big backgrounds) are cached at runtime instead.
      includeAssets: ['favicon/**'],
      manifest: {
        name: 'pomoSpace',
        short_name: 'pomoSpace',
        description: 'Focus timer with breaks',
        start_url: '.',
        scope: '/',
        display: 'standalone',
        background_color: '#0b0b0b',
        theme_color: '#0b0b0b',
        categories: ['productivity', 'utilities'],
        icons: [
          {
            src: '/favicon/android-icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/favicon/android-icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable'
          },
          {
            src: '/favicon/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: '/favicon/favicon-96x96.png',
            sizes: '96x96',
            type: 'image/png',
            purpose: 'any'
          }
        ],
        shortcuts: [
          {
            name: '25 min focus',
            short_name: 'Focus 25',
            url: '/?preset=focus25',
            description: 'Start a 25-minute focus session'
          },
          {
            name: '5 min break',
            short_name: 'Break 5',
            url: '/?preset=break5',
            description: 'Start a 5-minute break'
          }
        ]
      },
      workbox: {
        // Precache only core web assets and small icons; exclude heavy folders.
        globPatterns: ['**/*.{js,css,html,svg,webp,ico,png}'],
        globIgnores: ['**/sounds/**', '**/3d/**', '**/background/**'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/sounds/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'sounds',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/background/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'backgrounds',
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 90 },
            },
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/3d/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'assets-3d',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/favicon/'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'favicons',
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
        ],
      },
      devOptions: {
        enabled: true,
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
