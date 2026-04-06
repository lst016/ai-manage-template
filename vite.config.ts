import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import vitePluginCheckUpdate from './build/vite-plugin-check-update'

export default defineConfig(() => {

  return {
    base: './',
    plugins: [
      react(),
      vitePluginCheckUpdate()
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
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            'vendor-antd': ['antd', '@ant-design/icons', '@ant-design/x', '@ant-design/pro-components'],
            'vendor-echarts': ['echarts', 'echarts-for-react', 'zrender'],
            'vendor-utils': ['axios', 'dayjs', 'zustand', 'i18next', 'react-i18next'],
          }
        }
      }
    }
  }
})
