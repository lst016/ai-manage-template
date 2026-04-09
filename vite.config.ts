import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { VitePWA } from 'vite-plugin-pwa'
import vitePluginCheckUpdate from './build/vite-plugin-check-update'

export default defineConfig(() => {

  return {
    base: './',
    plugins: [
      react(),
      vitePluginCheckUpdate(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'icons/*.png', 'icons/*.svg'],
        manifest: {
          name: 'AI Manage',
          short_name: 'AIM',
          description: 'AI-powered management platform',
          theme_color: '#1890ff',
          background_color: '#ffffff',
          display: 'standalone',
          start_url: '/',
          icons: [
            { src: '/icons/icon-192.svg', sizes: '192x192', type: 'image/svg+xml' },
            { src: '/icons/icon-512.svg', sizes: '512x512', type: 'image/svg+xml' }
          ]
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
          maximumFileSizeToCacheInBytes: 15 * 1024 * 1024, // 15MB - 支持 ace-editor 等大型库
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 }
              }
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 }
              }
            }
          ]
        }
      })
    ],
    resolve: {
      alias: {'@': path.resolve(__dirname, 'src')}
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: 'http://localhost:8081',
          changeOrigin: true
        }
      },
      host: true
    },
    build: {
      // 启用资源预加载
      rollupOptions: {
        output: {
          // 入口 chunk 分割 - 确保首屏关键资源优先加载
          manualChunks: (id) => {
            // 核心框架 - 最早加载
            if (id.includes('node_modules/react')) return 'vendor-react'
            if (id.includes('node_modules/react-dom')) return 'vendor-react-dom'
            // Ant Design 核心
            if (id.includes('node_modules/antd')) return 'vendor-antd-core'
            // Ant Design Pro Components
            if (id.includes('node_modules/@ant-design/pro-components')) return 'vendor-pro'
            // Ant Design Icons
            if (id.includes('node_modules/@ant-design/icons')) return 'vendor-antd-icons'
            // Ant Design X (AI 相关组件)
            if (id.includes('node_modules/@ant-design/x')) return 'vendor-antd-x'
            // 图表库
            if (id.includes('node_modules/echarts') || id.includes('node_modules/zrender')) return 'vendor-echarts'
            // 工具库
            if (id.includes('node_modules/zustand') || 
                id.includes('node_modules/i18next') || 
                id.includes('node_modules/axios') || 
                id.includes('node_modules/dayjs') ||
                id.includes('node_modules/clipboard') ||
                id.includes('node_modules/lodash')) return 'vendor-utils'
            // 编辑器相关 - 拆分处理
            if (id.includes('node_modules/@wangeditor')) return 'vendor-wangeditor'
            if (id.includes('node_modules/ace-builds')) return 'vendor-ace'
            // 拖拽/布局
            if (id.includes('node_modules/@dnd-kit') ||
                id.includes('node_modules/react-grid-layout') ||
                id.includes('node_modules/react-resizable')) return 'vendor-layout'
            // 数据处理
            if (id.includes('node_modules/xlsx') || 
                id.includes('node_modules/diff') ||
                id.includes('node_modules/pinyin-pro')) return 'vendor-data'
          },
          // 资源 chunk 命名
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
          assetFileNames: (assetInfo) => {
            const name = assetInfo.name || ''
            if (/\.(woff2?|eot|ttf|otf)$/i.test(name)) {
              return 'assets/fonts/[name]-[hash][extname]'
            }
            if (/\.(png|jpe?g|gif|svg|webp|ico)$/i.test(name)) {
              return 'assets/images/[name]-[hash][extname]'
            }
            if (/\.css$/i.test(name)) {
              return 'assets/css/[name]-[hash][extname]'
            }
            return 'assets/[name]-[hash][extname]'
          }
        }
      },
      // 开启 CSS 代码分割
      cssCodeSplit: true,
      // 开启目录规模分割
      splitVendorChunks: 'provided',
      // sourcemap 生产环境不开启（减小体积）
      sourcemap: false,
      // 压缩配置
      minify: 'esbuild',
      // 目标浏览器
      target: 'es2020',
      // 动态 import 预加载
      experimentalMinChunkSize: 50000,
    },
    // 资源内联阈值
    assetsInclude: ['**/*.svg'],
    // 预加载配置
    // ⚠️ 注意：Vite 的预加载由浏览器根据 <link rel="modulepreload"> 自动处理
    // 以下配置确保关键资源能被正确预加载
    optimizeDeps: {
      // 预构建依赖 - 确保核心依赖被尽早预构建
      include: [
        'react',
        'react-dom',
        'react-router-dom',
        'antd',
        '@ant-design/icons',
        'axios',
        'dayjs',
        'zustand'
      ],
      // 排除不需要预构建的
      exclude: []
    }
  }
})
