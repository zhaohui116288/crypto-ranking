 import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // 关键修复：添加 base 配置
  base: '/crypto-ranking/', // 根据你的仓库名调整
  
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      
      // 修复：更新包含的图标文件名
      includeAssets: [
        'favicon.ico', 
        'favicon-16x16.png',
        'favicon-32x32.png',
        'apple-touch-icon.png',
        'icon-192.png',       // 你的文件名
        'icon-512.png'        // 你的文件名
      ],
      
      manifest: {
        name: '加密货币市场分析器',
        short_name: 'CryptoRank',
        description: '实时加密货币市场排名与分析',
        theme_color: '#16213e',
        background_color: '#1a1a2e',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        
        // 修复：使用你的实际图标文件名
        icons: [
          {
            src: '/icon-192.png',     // 改为你的文件名
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/icon-512.png',     // 改为你的文件名
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/icon-512.png',     // 改为你的文件名
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.coingecko\.com\/api\/v3\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'coingecko-api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24
              },
              networkTimeoutSeconds: 10
            }
          },
          {
            urlPattern: /^https:\/\/assets\.coingecko\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'coingecko-images-cache',
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 60 * 60 * 24 * 7
              }
            }
          }
        ],
        
        // 添加：清理 vite.svg 缓存
        skipWaiting: true,
        clientsClaim: true
      },
      
      // 关键修复：exclude 应该在这里，而不是在 workbox 里面
      exclude: [/vite\.svg$/, /\.map$/],
      
      // 添加：开发模式配置
      devOptions: {
        enabled: true,
        type: 'module',
        navigateFallback: 'index.html'
      }
    })
  ],
  
  server: {
    host: '0.0.0.0',
    port: 5173,
    open: true
  },
  
  build: {
    outDir: 'dist',
    sourcemap: true,
    
    // 添加：确保图标文件被正确复制
    assetsInlineLimit: 4096,
    
    // 添加：清理构建
    emptyOutDir: true,
    
    // 添加：构建报告
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  },
  
  // 添加：预览配置
  preview: {
    port: 4173,
    open: true
  }
})