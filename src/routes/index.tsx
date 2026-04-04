import {Navigate} from 'react-router-dom'
import Layout from '@/layouts/Layout'
import {pageRoutes} from './pageModules'
import LoginCallback from '@/layouts/LoginCallback'

export const routes = [
  {
    path: '/',
    element: <Layout/>,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace/> },
      ...pageRoutes
    ]
  },
  {
    path: '/loginCallback',
    element: <LoginCallback/>
  },
  {path: '*', element: <Navigate to="/" replace/>}
]
