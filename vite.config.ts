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
          manualChunks: (id) => {
            if (id.includes('node_modules/@ant-design/pro-components')) return 'vendor-pro'
            if (id.includes('node_modules/antd') && !id.includes('@ant-design/pro-components')) return 'vendor-antd-core'
            if (id.includes('node_modules/@ant-design/icons')) return 'vendor-antd-icons'
            if (id.includes('node_modules/@ant-design/x')) return 'vendor-antd-x'
            if (id.includes('node_modules/echarts')) return 'vendor-echarts'
            if (id.includes('node_modules/react')) return 'vendor-react'
            if (id.includes('node_modules/zustand') || id.includes('node_modules/i18next') || id.includes('node_modules/axios') || id.includes('node_modules/dayjs')) return 'vendor-utils'
          }
        }
      }
    }
  }
})
