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
    }
  }
})
