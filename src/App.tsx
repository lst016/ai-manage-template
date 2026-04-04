import { RouterProvider, createHashRouter } from 'react-router-dom'
import { routes } from './routes'
import { useEffect } from 'react'
import { useAuthStore } from '@/store/useAuthStore'

export const router = createHashRouter(routes as any)

function App() {
  const initialize = useAuthStore((s) => s.initialize)
  
  useEffect(() => {
    initialize()
  }, [initialize])
  
  return <RouterProvider router={router} />
}

export default App
