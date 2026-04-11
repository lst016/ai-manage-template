import React, { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { FullPageSkeleton } from '../components/common/SkeletonScreen'
import AppLayout from '../layouts/AppLayout'
import BlankLayout from '../layouts/BlankLayout'
import FeedbackDashboard from '../pages/ai/FeedbackDashboard'
import RecommendationPage from '../pages/ai/RecommendationPage'
import ModelRegistryPage from '../pages/ai/ModelRegistryPage'
import KnowledgeBasePage from '../pages/ai/KnowledgeBasePage'
import PromptManagementPage from '../pages/ai/PromptManagementPage'
import AgentStudioPage from '../pages/ai/AgentStudioPage'
import ChatbotBuilderPage from '../pages/ai/ChatbotBuilderPage'
import ChatbotSimulatorPage from '../pages/ai/ChatbotSimulatorPage'
import AgentWorkflowBuilderPage from '../pages/ai/AgentWorkflowBuilderPage'
import AgentExecutionMonitorPage from '../pages/ai/AgentExecutionMonitorPage'
import AgentMemoryPage from '../pages/ai/AgentMemoryPage'
import AgentToolPage from '../pages/ai/AgentToolPage'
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

// V30.0 可观测性/告警
import ObservabilityDashboard from '../pages/ops/ObservabilityDashboard'
import AlertRulePage from '../pages/ops/AlertRulePage'
import AlertChannelPage from '../pages/ops/AlertChannelPage'
import AlertCenter from '../pages/ops/AlertCenter'

// V31.0 新增页面
import DataClassificationPage from '../pages/governance/DataClassificationPage'
import DataCatalogPage from '../pages/governance/DataCatalogPage'
import DataQualityPage from '../pages/governance/DataQualityPage'
import BackupManagementPage from '../pages/ops/BackupManagementPage'
import ApiLifecyclePage from '../pages/system/ApiLifecyclePage'
import EsSearchPage from '../pages/tools/EsSearchPage'

// V30.0 事件管理
import IncidentPage from '../pages/ops/IncidentPage'
import IncidentDetailPage from '../pages/ops/IncidentDetailPage'
import PostmortemPage from '../pages/ops/PostmortemPage'

// V30.0 Feature Flag
import FeatureFlagPage from '../pages/ops/FeatureFlagPage'
import FlagDetailPage from '../pages/ops/FlagDetailPage'
import FlagAnalyticsPage from '../pages/ops/FlagAnalyticsPage'

// V30.0 运维增强
import CommandAuditPage from '../pages/ops/CommandAuditPage'
import SessionManagementPage from '../pages/ops/SessionManagementPage'
import ApiChangeLogPage from '../pages/ops/ApiChangeLogPage'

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
  { path: '/ai/model-registry', component: ModelRegistryPage, skeletonType: 'table' },
  { path: '/ai/knowledge-base', component: KnowledgeBasePage, skeletonType: 'table' },
  { path: '/ai/prompt-management', component: PromptManagementPage, skeletonType: 'table' },
  { path: '/ai/agent-studio', component: AgentStudioPage, skeletonType: 'table' },
  { path: '/ai/chatbot-builder', component: ChatbotBuilderPage, skeletonType: 'table' },
  { path: '/ai/chatbot-simulator', component: ChatbotSimulatorPage, skeletonType: 'table' },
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
  },
  // V30.0 可观测性
  { path: '/ops/dashboard', component: ObservabilityDashboard, skeletonType: 'dashboard' },
  { path: '/ops/alert-rule', component: AlertRulePage, skeletonType: 'table' },
  { path: '/ops/alert-channel', component: AlertChannelPage, skeletonType: 'table' },
  { path: '/ops/alert-center', component: AlertCenter, skeletonType: 'table' },
  // V30.0 事件管理
  { path: '/incident', component: IncidentPage, skeletonType: 'table' },
  { path: '/incident/:id', component: IncidentDetailPage, skeletonType: 'table' },
  { path: '/incident/:id/postmortem', component: PostmortemPage, skeletonType: 'form' },
  // V30.0 Feature Flag
  { path: '/feature-flag', component: FeatureFlagPage, skeletonType: 'table' },
  { path: '/feature-flag/:key', component: FlagDetailPage, skeletonType: 'form' },
  { path: '/feature-flag/analytics/:key', component: FlagAnalyticsPage, skeletonType: 'dashboard' },
  // V30.0 运维增强
  { path: '/ops/command-audit', component: CommandAuditPage, skeletonType: 'table' },
  { path: '/ops/session', component: SessionManagementPage, skeletonType: 'table' },
  { path: '/ops/api-changelog', component: ApiChangeLogPage, skeletonType: 'table' },
  // V31.0 新增路由
  { path: '/governance/data-classification', component: DataClassificationPage, skeletonType: 'table' },
  { path: '/governance/data-catalog', component: DataCatalogPage, skeletonType: 'table' },
  { path: '/governance/data-quality', component: DataQualityPage, skeletonType: 'table' },
  { path: '/ops/backup-management', component: BackupManagementPage, skeletonType: 'table' },
  { path: '/system/api-lifecycle', component: ApiLifecyclePage, skeletonType: 'table' },
  { path: '/tools/es-search', component: EsSearchPage, skeletonType: 'table' },
  // V34.0 Multi-Agent Orchestration + AgentOps
  { path: '/ai/agent-team', component: lazy(() => import('../pages/ai/AgentTeamPage')), lazy: true, skeletonType: 'table' },
  { path: '/ai/agent-marketplace', component: lazy(() => import('../pages/ai/AgentMarketplacePage')), lazy: true, skeletonType: 'card' },
  { path: '/ai/agent-evaluation', component: lazy(() => import('../pages/ai/AgentEvaluationPage')), lazy: true, skeletonType: 'table' },
  { path: '/ops/agent-ops', component: lazy(() => import('../pages/ops/AgentOpsPage')), lazy: true, skeletonType: 'dashboard' },
  // V34.0 知识图谱
  { path: '/knowledge/graph-builder', component: lazy(() => import('../pages/knowledge/GraphBuilderPage')), lazy: true, skeletonType: 'card' },
  { path: '/knowledge/graph-explore', component: lazy(() => import('../pages/knowledge/GraphExplorePage')), lazy: true, skeletonType: 'table' },
  // V34.0 模型编排
  { path: '/ai/model-pipeline', component: lazy(() => import('../pages/ai/ModelPipelinePage')), lazy: true, skeletonType: 'table' },
  { path: '/ai/pipeline-builder', component: lazy(() => import('../pages/ai/PipelineBuilderPage')), lazy: true, skeletonType: 'form' },
  // V35.0 Agent Workflow
  { path: '/ai/agent-workflow', component: AgentWorkflowBuilderPage, skeletonType: 'form' },
  { path: '/ai/agent-workflow/:id', component: AgentWorkflowBuilderPage, skeletonType: 'form' },
  { path: '/ai/agent-workflow-monitor', component: AgentExecutionMonitorPage, skeletonType: 'table' },
  // V35.0 Agent Memory & Tools
  { path: '/ai/agent-memory', component: AgentMemoryPage, skeletonType: 'table' },
  { path: '/ai/agent-tool', component: AgentToolPage, skeletonType: 'table' },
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
