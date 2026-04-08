import { Suspense } from 'react'
import { RouterProvider, createHashRouter } from 'react-router-dom'
import { routes } from './routes'
import { useEffect } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { Spin } from 'antd'
import { OfflineBanner } from '@/components/common/OfflineBanner'

export const router = createHashRouter(routes as any)

function App() {
  const initialize = useAuthStore((s) => s.initialize)

  useEffect(() => {
    initialize()
  }, [initialize])

  return <RouterProvider router={router} />
}

// Lazy-loaded App wrapper with Suspense
const AppWithSuspense = () => (
  <Suspense fallback={<Spin fullscreen />}>
    <OfflineBanner />
    <App />
  </Suspense>
)

export default AppWithSuspense
