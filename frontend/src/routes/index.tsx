import DynamicTablePage from '../pages/aiDynamic'
import WorkflowListPage from '../pages/workflow/ListPage'
import WorkflowEditor from '../pages/workflow/WorkflowEditor'
import WorkflowExecutionDetail from '../pages/workflow/WorkflowExecutionDetail'
import WebhookPage from '../pages/tools/WebhookPage'
import AiTaskPage from '../pages/tools/AiTaskPage'
import FeedbackStatsPage from '../pages/aiFeedback/FeedbackStatsPage'
import FeedbackDashboard from '../pages/ai/FeedbackDashboard'
import RecommendationPage from '../pages/ai/RecommendationPage'

import { Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from '../layouts/AppLayout'
import BlankLayout from '../layouts/BlankLayout'
import HomePage from '../pages/home/HomePage'
import WizardPage from '../pages/wizard/WizardPage'
import ConfigManagement from '../pages/config/ConfigManagement'
import DataSourcePage from '../pages/config/DataSourcePage'
import RelationConfigPage from '../pages/config/RelationConfigPage'
import PluginManagement from '../pages/config/PluginManagement'
import TemplateMarket from '../pages/config/TemplateMarket'
import JobManagement from '../pages/ops/JobManagement'
import ExportManagement from '../pages/ops/ExportManagement'
import NotificationCenter from '../pages/ops/NotificationCenter'
import HealthDashboard from '../pages/ops/HealthDashboard'
import PerformanceDashboard from '../pages/ops/PerformanceDashboard'
import TenantPage from '../pages/system/tenant'
import RolePage from '../pages/system/role'
import PermissionPage from '../pages/system/permission'
import DashboardPage from '../pages/dashboard/DashboardPage'
import BuilderPage from '../pages/dashboard/BuilderPage'
import ViewPage from '../pages/dashboard/ViewPage'
import ImportPage from '../pages/tools/ImportPage'
import ReportSchedulePage from '../pages/tools/ReportSchedulePage'

// 路由配置
const routes = [
  {
    path: '/',
    component: HomePage,
    layout: AppLayout,
    exact: true
  },
  {
    path: '/wizard',
    component: WizardPage,
    layout: AppLayout
  },
  {
    path: '/login',
    component: () => <div>Login Page</div>,
    layout: BlankLayout
  },
  {
    path: '/aiDynamic',
    component: DynamicTablePage,
    layout: AppLayout
  },
  {
    path: '/config',
    component: ConfigManagement,
    layout: AppLayout
  },
  {
    path: '/config/datasource',
    component: DataSourcePage,
    layout: AppLayout
  },
  {
    path: '/config/relation',
    component: RelationConfigPage,
    layout: AppLayout
  },
  {
    path: '/config/plugin',
    component: PluginManagement,
    layout: AppLayout
  },
  {
    path: '/config/template',
    component: TemplateMarket,
    layout: AppLayout
  },
  // 运维中心路由
  {
    path: '/ops/job',
    component: JobManagement,
    layout: AppLayout
  },
  {
    path: '/ops/export',
    component: ExportManagement,
    layout: AppLayout
  },
  {
    path: '/ops/notification',
    component: NotificationCenter,
    layout: AppLayout
  },
  {
    path: '/ops/health',
    component: HealthDashboard,
    layout: AppLayout
  },
  {
    path: '/ops/performance',
    component: PerformanceDashboard,
    layout: AppLayout
  },
  // 系统管理路由
  {
    path: '/system/tenant',
    component: TenantPage,
    layout: AppLayout
  },
  {
    path: '/system/role',
    component: RolePage,
    layout: AppLayout
  },
  {
    path: '/system/permission',
    component: PermissionPage,
    layout: AppLayout
  },
  // AI 智能仪表盘 - 概览
  {
    path: '/dashboard',
    component: DashboardPage,
    layout: AppLayout
  },
  // 仪表盘构建
  {
    path: '/dashboard/builder/:id?',
    component: BuilderPage,
    layout: AppLayout
  },
  // 仪表盘查看
  {
    path: '/dashboard/view/:id',
    component: ViewPage,
    layout: AppLayout
  },
  // 数据导入
  {
    path: '/tools/import',
    component: ImportPage,
    layout: AppLayout
  },
  // 报告调度
  {
    path: '/tools/report-schedule',
    component: ReportSchedulePage,
    layout: AppLayout
  },
  // 工作流
  {
    path: '/workflow',
    component: WorkflowListPage,
    layout: AppLayout
  },
  // 工作流编辑器
  {
    path: '/workflow/editor/:id?',
    component: WorkflowEditor,
    layout: AppLayout
  },
  // 工作流执行详情
  {
    path: '/workflow/execution/:id',
    component: WorkflowExecutionDetail,
    layout: AppLayout
  },
  // 工作流模板
  {
    path: '/workflow/templates',
    component: () => import('../pages/workflow/TemplateListPage'),
    layout: AppLayout
  },
  // 工作流分析
  {
    path: '/workflow/analytics',
    component: () => import('../pages/workflow/AnalyticsPage'),
    layout: AppLayout
  },
  // 审计日志
  {
    path: '/audit/log',
    component: () => import('../pages/audit/AuditLogPage'),
    layout: AppLayout
  },
  // 通知模板
  {
    path: '/tools/notification-template',
    component: () => import('../pages/tools/NotificationTemplatePage'),
    layout: AppLayout
  },
  // Webhook
  {
    path: '/webhook',
    component: WebhookPage,
    layout: AppLayout
  },
  // AI 任务
  {
    path: '/ai-task',
    component: AiTaskPage,
    layout: AppLayout
  },
  // AI 反馈统计
  {
    path: '/ai-feedback/stats',
    component: FeedbackStatsPage,
    layout: AppLayout
  },
  // AI 反馈分析看板
  {
    path: '/ai/feedback-dashboard',
    component: FeedbackDashboard,
    layout: AppLayout
  },
  // 智能推荐
  {
    path: '/ai/recommendations',
    component: RecommendationPage,
    layout: AppLayout
  }
]

// 路由包装组件
function RouteWrapper({ component: Component, layout: Layout }: any) {
  return (
    <Layout>
      <Component />
    </Layout>
  )
}

function AppRoutes() {
  return (
    <Routes>
      {routes.map((route, index) => (
        <Route
          key={index}
          path={route.path}
          element={
            route.exact ? (
              <Navigate to={route.path} replace />
            ) : (
              <RouteWrapper
                component={route.component}
                layout={route.layout}
              />
            )
          }
        />
      ))}
    </Routes>
  )
}

export default AppRoutes
