import {Navigate} from 'react-router-dom'
import Layout from '@/layouts/Layout'
import {pageRoutes} from './pageModules'
import LoginCallback from '@/layouts/LoginCallback'
import OpsIndexPage from '@/pages/ops'
import ObservabilityDashboard from '@/pages/ops/ObservabilityDashboard'
import AlertRulePage from '@/pages/ops/AlertRulePage'
import AlertChannelPage from '@/pages/ops/AlertChannelPage'
import AlertCenter from '@/pages/ops/AlertCenter'
import IncidentPage from '@/pages/ops/IncidentPage'
import IncidentDetailPage from '@/pages/ops/IncidentDetailPage'
import PostmortemPage from '@/pages/ops/PostmortemPage'
import FeatureFlagPage from '@/pages/ops/FeatureFlagPage'
import FlagDetailPage from '@/pages/ops/FlagDetailPage'
import FlagAnalyticsPage from '@/pages/ops/FlagAnalyticsPage'
import CommandAuditPage from '@/pages/ops/CommandAuditPage'
import SessionManagementPage from '@/pages/ops/SessionManagementPage'
import ApiChangeLogPage from '@/pages/ops/ApiChangeLogPage'

const opsRoutes = [
  {id: 'ops', path: 'ops', element: <OpsIndexPage/>},
  {id: 'ops/observability', path: 'ops/observability', element: <ObservabilityDashboard/>},
  {id: 'ops/alert-rules', path: 'ops/alert-rules', element: <AlertRulePage/>},
  {id: 'ops/alert-channels', path: 'ops/alert-channels', element: <AlertChannelPage/>},
  {id: 'ops/alert-center', path: 'ops/alert-center', element: <AlertCenter/>},
  {id: 'ops/incidents', path: 'ops/incidents', element: <IncidentPage/>},
  {id: 'ops/incidents/detail', path: 'ops/incidents/detail', element: <IncidentDetailPage/>},
  {id: 'ops/incidents/postmortem', path: 'ops/incidents/postmortem', element: <PostmortemPage/>},
  {id: 'ops/feature-flags', path: 'ops/feature-flags', element: <FeatureFlagPage/>},
  {id: 'ops/feature-flags/detail', path: 'ops/feature-flags/detail', element: <FlagDetailPage/>},
  {id: 'ops/feature-flags/analytics', path: 'ops/feature-flags/analytics', element: <FlagAnalyticsPage/>},
  {id: 'ops/command-audit', path: 'ops/command-audit', element: <CommandAuditPage/>},
  {id: 'ops/sessions', path: 'ops/sessions', element: <SessionManagementPage/>},
  {id: 'ops/api-change-log', path: 'ops/api-change-log', element: <ApiChangeLogPage/>},
]

export const routes = [
  {
    path: '/',
    element: <Layout/>,
    children: [
      {index: true, element: <Navigate to="/dashboard" replace/>},
      ...opsRoutes,
      ...pageRoutes,
    ],
  },
  {
    path: '/loginCallback',
    element: <LoginCallback/>,
  },
  {path: '*', element: <Navigate to="/" replace/>},
]
