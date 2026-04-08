import '@ant-design/v5-patch-for-react-19'
import ReactDOM from 'react-dom/client'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import enUS from 'antd/locale/en_US'
import { useTranslation } from 'react-i18next'
import App from './App'
import ErrorBoundary from '@/components/common/ErrorBoundary'
import { PerformanceMonitor } from '@/components/performance/PerformanceMonitor'
import './i18n'
import './index.css'
import { useTheme } from '@/hooks/useTheme'

const antdLocales: Record<string, typeof zhCN> = {
  zh: zhCN,
  en: enUS
};

if (import.meta.env.PROD) {
  (function () {
    const CHECK_INTERVAL = 60 * 1000 * 2
    const versionUrl = `${import.meta.env.BASE_URL}version.json`.replace(/\/+/g, '/')
    const versionKey = 'version'

    let initialVersion: string | null = null

    async function fetchVersion(): Promise<string | null> {
      try {
        const res = await fetch(`${versionUrl}?t=${Date.now()}`, { cache: 'no-store' })
        if (!res.ok) return null
        const data = await res.json()
        return (data && data[versionKey]) ?? null
      } catch {
        return null
      }
    }

    function checkUpdate() {
      fetchVersion().then((v) => {
        if (v == null) return
        if (initialVersion == null) {
          initialVersion = v
          return
        }
        if (v !== initialVersion) {
          // Note: message is hardcoded here because i18n.init runs after this IIFE
          // and i18next may not be ready. This is acceptable for a rare event.
          if (window.confirm('检测到版本更新，请刷新页面')) {
            window.location.reload()
          }
        }
      })
    }

    fetchVersion().then((v) => {
      initialVersion = v
      setInterval(checkUpdate, CHECK_INTERVAL)
    })
  })()
}

function AppWithLocale() {
  const { i18n } = useTranslation()
  const { antdTheme } = useTheme()
  return (
    <ErrorBoundary>
      <PerformanceMonitor>
        <ConfigProvider locale={antdLocales[i18n.language] ?? zhCN} theme={antdTheme}>
          <App />
        </ConfigProvider>
      </PerformanceMonitor>
    </ErrorBoundary>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <AppWithLocale />
)
