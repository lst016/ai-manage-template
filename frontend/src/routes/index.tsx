import React, { Suspense, lazy } from 'react'

// 静态导入的页面组件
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
import PipelineBuilderPage from '../pages/tools/PipelineBuilderPage'
import ReportTemplatePage from '../pages/tools/ReportTemplatePage'
import AuditAnalyticsPage from '../pages/analytics/AuditAnalyticsPage'

// 懒加载的页面组件 - 减少首屏加载体积
const LazyTemplateListPage = lazy(() => import('../pages/workflow/TemplateListPage'))
const LazyAnalyticsPage = lazy(() => import('../pages/workflow/AnalyticsPage'))
const LazyAuditLogPage = lazy(() => import('../pages/audit/AuditLogPage'))
const LazyNotificationTemplatePage = lazy(() => import('../pages/tools/NotificationTemplatePage'))

// 骨架屏加载组件
import { FullPageSkeleton } from '../components/common/SkeletonScreen'

// 路由级加载占位组件
function RouteLoader({ type = 'table' }: { type?: 'table' | 'card' | 'list' | 'dashboard' | 'form' }) {
  return (
    <div style={{ padding: 24 }}>
      <FullPageSkeleton type={type} active />
    </div>
  )
}

// 路由配置
const routes = [
  {
    path: '/',
    component: HomePage,
    layout: AppLayout,
    exact: true,
    skeletonType: 'card' as const
  },
  {
    path: '/wizard',
    component: WizardPage,
    layout: AppLayout,
    skeletonType: 'form' as const
  },
  {
    path: '/login',
    component: () => <div>Login Page</div>,
    layout: BlankLayout
  },
  {
    path: '/aiDynamic',
    component: DynamicTablePage,
    layout: AppLayout,
    skeletonType: 'table' as const
  },
  {
    path: '/config',
    component: ConfigManagement,
    layout: AppLayout,
    skeletonType: 'table' as const
  },
  {
    path: '/config/datasource',
    component: DataSourcePage,
    layout: AppLayout,
    skeletonType: 'table' as const
  },
  {
    path: '/config/relation',
    component: RelationConfigPage,
    layout: AppLayout,
    skeletonType: 'table' as const
  },
  {
    path: '/config/plugin',
    component: PluginManagement,
    layout: AppLayout,
    skeletonType: 'card' as const
  },
  {
    path: '/config/template',
    component: TemplateMarket,
    layout: AppLayout,
    skeletonType: 'card' as const
  },
  // 运维中心路由
  {
    path: '/ops/job',
    component: JobManagement,
    layout: AppLayout,
    skeletonType: 'table' as const
  },
  {
    path: '/ops/export',
    component: ExportManagement,
    layout: AppLayout,
    skeletonType: 'table' as const
  },
  {
    path: '/ops/notification',
    component: NotificationCenter,
    layout: AppLayout,
    skeletonType: 'list' as const
  },
  {
    path: '/ops/health',
    component: HealthDashboard,
    layout: AppLayout,
    skeletonType: 'dashboard' as const
  },
  {
    path: '/ops/performance',
    component: PerformanceDashboard,
    layout: AppLayout,
    skeletonType: 'dashboard' as const
  },
  // 系统管理路由
  {
    path: '/system/tenant',
    component: TenantPage,
    layout: AppLayout,
    skeletonType: 'table' as const
  },
  {
    path: '/system/role',
    component: RolePage,
    layout: AppLayout,
    skeletonType: 'table' as const
  },
  {
    path: '/system/permission',
    component: PermissionPage,
    layout: AppLayout,
    skeletonType: 'table' as const
  },
  // AI 智能仪表盘 - 概览
  {
    path: '/dashboard',
    component: DashboardPage,
    layout: AppLayout,
    skeletonType: 'dashboard' as const
  },
  // 仪表盘构建
  {
    path: '/dashboard/builder/:id?',
    component: BuilderPage,
    layout: AppLayout,
    skeletonType: 'form' as const
  },
  // 仪表盘查看
  {
    path: '/dashboard/view/:id',
    component: ViewPage,
    layout: AppLayout,
    skeletonType: 'dashboard' as const
  },
  // 数据导入
  {
    path: '/tools/import',
    component: ImportPage,
    layout: AppLayout,
    skeletonType: 'form' as const
  },
  // 报告调度
  {
    path: '/tools/report-schedule',
    component: ReportSchedulePage,
    layout: AppLayout,
    skeletonType: 'table' as const
  },
  // Data Pipeline 构建器
  {
    path: '/tools/pipeline',
    component: PipelineBuilderPage,
    layout: AppLayout,
    skeletonType: 'form' as const
  },
  // 报告模板
  {
    path: '/tools/report-template',
    component: ReportTemplatePage,
    layout: AppLayout,
    skeletonType: 'table' as const
  },
  // 工作流
  {
    path: '/workflow',
    component: WorkflowListPage,
    layout: AppLayout,
    skeletonType: 'table' as const
  },
  // 工作流编辑器
  {
    path: '/workflow/editor/:id?',
    component: WorkflowEditor,
    layout: AppLayout,
    skeletonType: 'form' as const
  },
  // 工作流执行详情
  {
    path: '/workflow/execution/:id',
    component: WorkflowExecutionDetail,
    layout: AppLayout,
    skeletonType: 'table' as const
  },
  // 工作流模板 - 懒加载
  {
    path: '/workflow/templates',
    component: LazyTemplateListPage,
    layout: AppLayout,
    lazy: true,
    skeletonType: 'card' as const
  },
  // 工作流分析 - 懒加载
  {
    path: '/workflow/analytics',
    component: LazyAnalyticsPage,
    layout: AppLayout,
    lazy: true,
    skeletonType: 'dashboard' as const
  },
  // 审计日志 - 懒加载
  {
    path: '/audit/log',
    component: LazyAuditLogPage,
    layout: AppLayout,
    lazy: true,
    skeletonType: 'table' as const
  },
  // 审计分析
  {
    path: '/analytics/audit',
    component: AuditAnalyticsPage,
    layout: AppLayout,
    skeletonType: 'dashboard' as const
  },
  // 通知模板 - 懒加载
  {
    path: '/tools/notification-template',
    component: LazyNotificationTemplatePage,
    layout: AppLayout,
    lazy: true,
    skeletonType: 'table' as const
  },
  // Webhook
  {
    path: '/webhook',
    component: WebhookPage,
    layout: AppLayout,
    skeletonType: 'table' as const
  },
  // AI 任务
  {
    path: '/ai-task',
    component: AiTaskPage,
    layout: AppLayout,
    skeletonType: 'table' as const
  },
  // AI 反馈统计
  {
    path: '/ai-feedback/stats',
    component: FeedbackStatsPage,
    layout: AppLayout,
    skeletonType: 'dashboard' as const
  },
  // AI 反馈分析看板
  {
    path: '/ai/feedback-dashboard',
    component: FeedbackDashboard,
    layout: AppLayout,
    skeletonType: 'dashboard' as const
  },
  // 智能推荐
  {
    path: '/ai/recommendations',
    component: RecommendationPage,
    layout: AppLayout,
    skeletonType: 'list' as const
  }
]

// 路由包装组件 - 包含 Suspense
function RouteWrapper({ 
  component: Component, 
  layout: Layout, 
  skeletonType = 'table',
  lazy 
}: { 
  component: React.ComponentType | React.LazyExoticComponent<any>
  layout: React.ComponentType
  skeletonType?: 'table' | 'card' | 'list' | 'dashboard' | 'form'
  lazy?: boolean
}) {
  const WrappedContent = (
    <Layout>
      <Component />
    </Layout>
  )

  // 懒加载组件需要 Suspense 包装
  if (lazy) {
    return (
      <Suspense fallback={<RouteLoader type={skeletonType} />}>
        {WrappedContent}
      </Suspense>
    )
  }

  return WrappedContent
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
                component={route.component as React.ComponentType}
                layout={route.layout}
                skeletonType={route.skeletonType}
                lazy={route.lazy}
              />
            )
          }
        />
      ))}
    </Routes>
  )
}

export default AppRoutes
