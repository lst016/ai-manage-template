import React, { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { FullPageSkeleton } from '../components/common/SkeletonScreen'
import AppLayout from '../layouts/AppLayout'
import BlankLayout from '../layouts/BlankLayout'
import FeedbackDashboard from '../pages/ai/FeedbackDashboard'
import RecommendationPage from '../pages/ai/RecommendationPage'
import DynamicTablePage from '../pages/aiDynamic'
import FeedbackStatsPage from '../pages/aiFeedback/FeedbackStatsPage'
import DataLineagePage from '../pages/analytics/DataLineagePage'
import FieldHistoryPage from '../pages/audit/FieldHistoryPage'
import ApiAnalyticsPage from '../pages/ops/ApiAnalyticsPage'
import GraphQLPlayground from '../pages/tools/GraphQLPlayground'
import BackupPage from '../pages/ops/BackupPage';
import DepartmentPage from '../pages/system/department';
import UserManagementPage from '../pages/system/user/UserManagementPage';
import AuditAnalyticsPage from '../pages/analytics/AuditAnalyticsPage'
import AuditLogPage from '../pages/audit/AuditLogPage'
import TenantConfigPage from '../pages/system/TenantConfigPage'
import SsoSettingsPage from '../pages/system/SsoSettingsPage'
import ComplianceExportPage from '../pages/compliance/ComplianceExportPage'
import AuditArchivePage from '../pages/audit/AuditArchivePage'
import ConfigManagement from '../pages/config/ConfigManagement'
import DataSourcePage from '../pages/config/DataSourcePage'
import PluginManagement from '../pages/config/PluginManagement'
import RelationConfigPage from '../pages/config/RelationConfigPage'
import TemplateMarket from '../pages/config/TemplateMarket'
import BuilderPage from '../pages/dashboard/BuilderPage'
import DashboardPage from '../pages/dashboard/DashboardPage'
import ViewPage from '../pages/dashboard/ViewPage'
import HomePage from '../pages/home/HomePage'
import ExportManagement from '../pages/ops/ExportManagement'
import HealthDashboard from '../pages/ops/HealthDashboard'
import JobManagement from '../pages/ops/JobManagement'
import NotificationCenter from '../pages/ops/NotificationCenter'
import PerformanceDashboard from '../pages/ops/PerformanceDashboard'
import PermissionPage from '../pages/system/permission'
import PluginMarketPage from '../pages/system/PluginMarketPage'
import RolePage from '../pages/system/role'
import TenantPage from '../pages/system/tenant'
import AiTaskPage from '../pages/tools/AiTaskPage'
import ImportPage from '../pages/tools/ImportPage'
import NotificationTemplatePage from '../pages/tools/NotificationTemplatePage'
import PipelineBuilderPage from '../pages/tools/PipelineBuilderPage'
import ReportSchedulePage from '../pages/tools/ReportSchedulePage'
import ReportTemplatePage from '../pages/tools/ReportTemplatePage'
import WebhookPage from '../pages/tools/WebhookPage'
import WizardPage from '../pages/wizard/WizardPage'
import AnalyticsPage from '../pages/workflow/AnalyticsPage'
import WorkflowExecutionDetail from '../pages/workflow/WorkflowExecutionDetail'
import WorkflowListPage from '../pages/workflow/ListPage'
import TemplateListPage from '../pages/workflow/TemplateListPage'
import WorkflowEditor from '../pages/workflow/WorkflowEditor'

const LazyAnalyticsCopilotPage = lazy(() => import('../pages/ai/AnalyticsCopilotPage'))
const LazyTriggerPage = lazy(() => import('../pages/workflow/TriggerPage'))
const LazyNotificationHubPage = lazy(() => import('../pages/notification/NotificationHubPage'))

type SkeletonType = 'table' | 'card' | 'list' | 'dashboard' | 'form'

interface RouteConfig {
  path: string
  component: React.ComponentType<any> | React.LazyExoticComponent<React.ComponentType<any>>
  skeletonType?: SkeletonType
  lazy?: boolean
}

function RouteLoader({ type = 'table' }: { type?: SkeletonType }) {
  return (
    <div style={{ padding: 24 }}>
      <FullPageSkeleton type={type} active />
    </div>
  )
}

const appRoutes: RouteConfig[] = [
  { path: '/', component: HomePage, skeletonType: 'card' },
  { path: '/wizard', component: WizardPage, skeletonType: 'form' },
  { path: '/aiDynamic', component: DynamicTablePage, skeletonType: 'table' },
  { path: '/config', component: ConfigManagement, skeletonType: 'table' },
  { path: '/config/datasource', component: DataSourcePage, skeletonType: 'table' },
  { path: '/config/relation', component: RelationConfigPage, skeletonType: 'table' },
  { path: '/config/plugin', component: PluginManagement, skeletonType: 'card' },
  { path: '/config/template', component: TemplateMarket, skeletonType: 'card' },
  { path: '/ops/job', component: JobManagement, skeletonType: 'table' },
  { path: '/ops/export', component: ExportManagement, skeletonType: 'table' },
  { path: '/ops/notification', component: NotificationCenter, skeletonType: 'list' },
  { path: '/ops/backup', component: BackupPage, skeletonType: 'table' },
  { path: '/ops/health', component: HealthDashboard, skeletonType: 'dashboard' },
  { path: '/ops/performance', component: PerformanceDashboard, skeletonType: 'dashboard' },
  { path: '/system/tenant', component: TenantPage, skeletonType: 'table' },
  { path: '/system/role', component: RolePage, skeletonType: 'table' },
  { path: '/system/permission', component: PermissionPage, skeletonType: 'table' },
  { path: '/system/department', component: DepartmentPage, skeletonType: 'table' },
  { path: '/system/user', component: UserManagementPage, skeletonType: 'table' },
  { path: '/system/plugin-market', component: PluginMarketPage, skeletonType: 'card' },
  { path: '/dashboard', component: DashboardPage, skeletonType: 'dashboard' },
  { path: '/dashboard/builder/:id?', component: BuilderPage, skeletonType: 'form' },
  { path: '/dashboard/view/:id', component: ViewPage, skeletonType: 'dashboard' },
  { path: '/tools/import', component: ImportPage, skeletonType: 'form' },
  { path: '/tools/report-schedule', component: ReportSchedulePage, skeletonType: 'table' },
  { path: '/tools/pipeline', component: PipelineBuilderPage, skeletonType: 'form' },
  { path: '/tools/report-template', component: ReportTemplatePage, skeletonType: 'table' },
  { path: '/workflow', component: WorkflowListPage, skeletonType: 'table' },
  { path: '/workflow/editor/:id?', component: WorkflowEditor, skeletonType: 'form' },
  { path: '/workflow/execution/:id', component: WorkflowExecutionDetail, skeletonType: 'table' },
  { path: '/workflow/templates', component: TemplateListPage, skeletonType: 'card' },
  { path: '/workflow/analytics', component: AnalyticsPage, skeletonType: 'dashboard' },
  { path: '/audit/log', component: AuditLogPage, skeletonType: 'table' },
  { path: '/system/tenant-config', component: TenantConfigPage, skeletonType: 'table' },
  { path: '/system/sso-settings', component: SsoSettingsPage, skeletonType: 'table' },
  { path: '/compliance/export', component: ComplianceExportPage, skeletonType: 'table' },
  { path: '/audit/archive', component: AuditArchivePage, skeletonType: 'table' },
  { path: '/analytics/lineage', component: DataLineagePage, skeletonType: 'table' },
  { path: '/audit/field-history', component: FieldHistoryPage, skeletonType: 'table' },
  { path: '/ops/api-analytics', component: ApiAnalyticsPage, skeletonType: 'dashboard' },
  { path: '/tools/graphql', component: GraphQLPlayground, skeletonType: 'form' },
  { path: '/analytics/audit', component: AuditAnalyticsPage, skeletonType: 'dashboard' },
  { path: '/tools/notification-template', component: NotificationTemplatePage, skeletonType: 'table' },
  { path: '/webhook', component: WebhookPage, skeletonType: 'table' },
  { path: '/ai-task', component: AiTaskPage, skeletonType: 'table' },
  { path: '/ai-feedback/stats', component: FeedbackStatsPage, skeletonType: 'dashboard' },
  { path: '/ai/feedback-dashboard', component: FeedbackDashboard, skeletonType: 'dashboard' },
  { path: '/ai/recommendations', component: RecommendationPage, skeletonType: 'list' },
  {
    path: '/ai/analytics',
    component: LazyAnalyticsCopilotPage,
    lazy: true,
    skeletonType: 'table'
  },
  {
    path: '/workflow/trigger',
    component: LazyTriggerPage,
    lazy: true,
    skeletonType: 'table'
  },
  {
    path: '/notification/hub',
    component: LazyNotificationHubPage,
    lazy: true,
    skeletonType: 'list'
  }
]

function PageElement({
  component: Component,
  skeletonType = 'table',
  lazy
}: {
  component: RouteConfig['component']
  skeletonType?: SkeletonType
  lazy?: boolean
}) {
  if (!lazy) {
    return <Component />
  }

  return (
    <Suspense fallback={<RouteLoader type={skeletonType} />}>
      <Component />
    </Suspense>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {appRoutes.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={
              <PageElement
                component={route.component}
                skeletonType={route.skeletonType}
                lazy={route.lazy}
              />
            }
          />
        ))}
      </Route>
      <Route
        path="/login"
        element={
          <BlankLayout>
            <div>Login Page</div>
          </BlankLayout>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRoutes
