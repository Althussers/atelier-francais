import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  for (const k of ['VITE_SUPABASE_PUBLISHABLE_KEY', 'VITE_SUPABASE_ANON_KEY']) {
    const key = env[k]
    if (key && !key.startsWith('sb_publishable_')) {
      let valid = false
      try {
        valid = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role === 'anon'
      } catch {
        /* invalid client key */
      }
      if (!valid) throw Error('请使用 Supabase publishable 或 anon 公钥')
    }
  }
  return {
    base: './',
    build: {
      rollupOptions: {
        output: { manualChunks: { react: ['react', 'react-dom/client'], schemas: ['zod'] } },
      },
    },
    server: { allowedHosts: ['.preview.chatgpt.site'] },
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          name: 'Atelier Français · 私人法语学校',
          short_name: 'Atelier',
          description: '法语课程与练习',
          theme_color: '#103f34',
          background_color: '#f8f7f2',
          display: 'standalone',
          lang: 'zh-CN',
          start_url: './',
          icons: [192, 512].map((n) => ({
            src: 'icon-' + n + '.png',
            type: 'image/png',
            sizes: n + 'x' + n,
          })),
        },
        workbox: {
          cleanupOutdatedCaches: true,
          navigateFallback: 'index.html',
          globPatterns: ['**/*.{html,js,css,webp,svg,png,woff2,json,bin,mp3}'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        },
      }),
    ],
  }
})
