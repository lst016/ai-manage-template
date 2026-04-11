import React from 'react'
import { Layout, Menu, Drawer } from 'antd'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  HomeOutlined,
  AppstoreOutlined,
  SettingOutlined,
  DatabaseOutlined,
  ApiOutlined,
  LinkOutlined,
  FileTextOutlined,
  AppstoreAddOutlined,
  ShopOutlined,
  ToolOutlined,
  BellOutlined,
  HeartOutlined,
  ExportOutlined,
  ScheduleOutlined,
  TeamOutlined,
  SafetyOutlined,
  LockOutlined,
  DashboardOutlined,
  UploadOutlined,
  ShareAltOutlined,
  RobotOutlined,
  BarChartOutlined,
  BulbOutlined,
  LikeOutlined,
  ThunderboltOutlined,
  CloudUploadOutlined,
  UserOutlined,
  ClusterOutlined,
  SaveOutlined,
  NodeIndexOutlined,
  HistoryOutlined,
  ConsoleSqlOutlined,
  SafetyCertificateOutlined,
  FileProtectOutlined,
  AuditOutlined,
  AlertOutlined,
  WarningOutlined,
  FlagOutlined,
  SecurityScanOutlined,
  UnorderedListOutlined,
  SwapOutlined,
  SearchOutlined
} from '@ant-design/icons'
import { useMobileMenu } from '../../hooks/useMobileMenu'

const { Sider } = Layout

const menuItems = [
  {
    key: '/',
    icon: <HomeOutlined />,
    label: '首页'
  },
  {
    key: 'dashboard',
    icon: <DashboardOutlined />,
    label: '仪表盘',
    children: [
      {
        key: '/dashboard',
        icon: <DashboardOutlined />,
        label: '概览'
      },
      {
        key: '/dashboard/builder',
        icon: <AppstoreAddOutlined />,
        label: '构建仪表盘'
      }
    ]
  },
  {
    key: '/wizard',
    icon: <AppstoreOutlined />,
    label: '创建表管理'
  },
  {
    key: 'config',
    icon: <SettingOutlined />,
    label: '配置管理',
    children: [
      {
        key: '/config/datasource',
        icon: <DatabaseOutlined />,
        label: '数据源'
      },
      {
        key: '/config/relation',
        icon: <LinkOutlined />,
        label: '表关联'
      },
      {
        key: '/config',
        icon: <FileTextOutlined />,
        label: '页面配置'
      },
      {
        key: '/config/plugin',
        icon: <ApiOutlined />,
        label: '插件管理'
      },
      {
        key: '/config/template',
        icon: <ShopOutlined />,
        label: '模板市场'
      }
    ]
  },
  {
    key: 'ops',
    icon: <ToolOutlined />,
    label: '运维中心',
    children: [
      {
        key: '/ops/dashboard',
        icon: <DashboardOutlined />,
        label: '可观测性仪表盘'
      },
      {
        key: '/ops/alert-center',
        icon: <AlertOutlined />,
        label: '告警中心'
      },
      {
        key: '/ops/alert-rule',
        icon: <WarningOutlined />,
        label: '告警规则'
      },
      {
        key: '/ops/alert-channel',
        icon: <BellOutlined />,
        label: '告警渠道'
      },
      {
        key: '/ops/health',
        icon: <HeartOutlined />,
        label: '系统健康'
      },
      {
        key: '/ops/backup',
        icon: <SaveOutlined />,
        label: '备份管理'
      },
      {
        key: '/ops/job',
        icon: <ScheduleOutlined />,
        label: '定时任务'
      },
      {
        key: '/ops/export',
        icon: <ExportOutlined />,
        label: '导出任务'
      },
      {
        key: '/ops/notification',
        icon: <BellOutlined />,
        label: '通知中心'
      },
      {
        key: '/notification/hub',
        icon: <BellOutlined />,
        label: '通知聚合中心'
      }
    ]
  },
  {
    key: 'incident',
    icon: <WarningOutlined />,
    label: '事件管理',
    children: [
      {
        key: '/incident',
        icon: <UnorderedListOutlined />,
        label: '事件列表'
      }
    ]
  },
  {
    key: 'feature-flag',
    icon: <FlagOutlined />,
    label: 'Feature Flag',
    children: [
      {
        key: '/feature-flag',
        icon: <FlagOutlined />,
        label: '开关管理'
      }
    ]
  },
  {
    key: 'ops-enhanced',
    icon: <SecurityScanOutlined />,
    label: '运维增强',
    children: [
      {
        key: '/ops/command-audit',
        icon: <AuditOutlined />,
        label: '命令审计'
      },
      {
        key: '/ops/session',
        icon: <SwapOutlined />,
        label: '会话管理'
      },
      {
        key: '/ops/api-changelog',
        icon: <HistoryOutlined />,
        label: 'API变更记录'
      },
      {
        key: '/ops/agent-ops',
        icon: <DashboardOutlined />,
        label: 'Agent 运维'
      }
    ]
  },
  {
    key: 'governance',
    icon: <SafetyOutlined />,
    label: '数据治理',
    children: [
      {
        key: '/governance/data-classification',
        icon: <SafetyOutlined />,
        label: '数据分类管理'
      },
      {
        key: '/governance/data-catalog',
        icon: <DatabaseOutlined />,
        label: '数据目录'
      },
      {
        key: '/governance/data-quality',
        icon: <BarChartOutlined />,
        label: '数据质量'
      }
    ]
  },
  {
    key: 'backup-management',
    icon: <SaveOutlined />,
    label: '备份管理',
    children: [
      {
        key: '/ops/backup-management',
        icon: <SaveOutlined />,
        label: '快照管理'
      }
    ]
  },
  {
    key: 'system',
    icon: <SettingOutlined />,
    label: '系统管理',
    children: [
      {
        key: '/system/tenant',
        icon: <TeamOutlined />,
        label: '租户管理'
      },
      {
        key: '/system/role',
        icon: <SafetyOutlined />,
        label: '角色管理'
      },
      {
        key: '/system/department',
        icon: <ClusterOutlined />,
        label: '部门管理'
      },
      {
        key: '/system/user',
        icon: <UserOutlined />,
        label: '用户管理'
      },
      {
        key: '/system/permission',
        icon: <LockOutlined />,
        label: '权限管理'
      },
      {
        key: '/system/plugin-market',
        icon: <AppstoreOutlined />,
        label: '插件市场'
      },
      {
        key: '/system/tenant-config',
        icon: <SettingOutlined />,
        label: '租户配置'
      },
      {
        key: '/system/sso-settings',
        icon: <SafetyCertificateOutlined />,
        label: 'SSO 设置'
      },
      {
        key: '/tools/import',
        icon: <UploadOutlined />,
        label: '数据导入'
      },
      {
        key: '/tools/report-schedule',
        icon: <ScheduleOutlined />,
        label: '报告调度'
      }
    ]
  },
  {
    key: 'workflow',
    icon: <ShareAltOutlined />,
    label: '工作流',
    children: [
      {
        key: '/workflow',
        icon: <ShareAltOutlined />,
        label: '工作流列表'
      },
      {
        key: '/workflow/templates',
        icon: <AppstoreOutlined />,
        label: '模板库'
      },
      {
        key: '/workflow/trigger',
        icon: <ThunderboltOutlined />,
        label: '自动化触发'
      },
      {
        key: '/workflow/analytics',
        icon: <DashboardOutlined />,
        label: '执行分析'
      }
    ]
  },
  {
    key: '/audit/log',
    icon: <FileTextOutlined />,
    label: '审计日志'
  },
  {
    key: '/audit/archive',
    icon: <AuditOutlined />,
    label: '审计归档'
  },
  {
    key: '/compliance/export',
    icon: <FileProtectOutlined />,
    label: '合规导出'
  },
  {
    key: '/analytics/lineage',
    icon: <NodeIndexOutlined />,
    label: '数据血缘'
  },
  {
    key: '/audit/field-history',
    icon: <HistoryOutlined />,
    label: '字段历史'
  },
  {
    key: '/analytics/audit',
    icon: <BarChartOutlined />,
    label: '审计分析'
  },
  {
    key: '/ops/api-analytics',
    icon: <BarChartOutlined />,
    label: 'API 统计'
  },
  {
    key: 'tools',
    icon: <ToolOutlined />,
    label: '工具',
    children: [
      {
        key: '/webhook',
        icon: <ApiOutlined />,
        label: 'Webhook管理'
      },
      {
        key: '/ai-task',
        icon: <RobotOutlined />,
        label: 'AI任务'
      },
      {
        key: '/ai-feedback/stats',
        icon: <LikeOutlined />,
        label: '反馈分析'
      },
      {
        key: '/ai/feedback-dashboard',
        icon: <BarChartOutlined />,
        label: 'AI 反馈分析'
      },
      {
        key: '/ai/recommendations',
        icon: <BulbOutlined />,
        label: '智能推荐'
      },
      {
        key: '/ai/analytics',
        icon: <DashboardOutlined />,
        label: 'AI 分析助手'
      },
      {
        key: '/ai/model-registry',
        icon: <ApiOutlined />,
        label: '模型注册中心'
      },
      {
        key: '/ai/knowledge-base',
        icon: <DatabaseOutlined />,
        label: '知识库'
      },
      {
        key: '/ai/prompt-management',
        icon: <FileTextOutlined />,
        label: '提示词模板'
      },
      {
        key: '/ai/agent-studio',
        icon: <RobotOutlined />,
        label: 'Agent 工作室'
      },
      {
        key: '/ai/agent-team',
        icon: <TeamOutlined />,
        label: 'Agent 团队'
      },
      {
        key: '/ai/agent-marketplace',
        icon: <ShopOutlined />,
        label: 'Agent 市场'
      },
      {
        key: '/ai/agent-evaluation',
        icon: <BarChartOutlined />,
        label: 'Agent 评估'
      },
      {
        key: '/ai/agent-ops',
        icon: <DashboardOutlined />,
        label: 'Agent 运维'
      },
      {
        key: '/ai/agent-workflow',
        icon: <NodeIndexOutlined />,
        label: 'Agent 工作流'
      },
      {
        key: '/ai/agent-workflow-monitor',
        icon: <BarChartOutlined />,
        label: '执行监控'
      },
      {
        key: '/ai/agent-memory',
        icon: <BulbOutlined />,
        label: 'Agent 记忆'
      },
      {
        key: '/ai/agent-tool',
        icon: <ToolOutlined />,
        label: 'Agent 工具'
      },
      {
        key: '/ai/chatbot-builder',
        icon: <RobotOutlined />,
        label: '对话机器人构建器'
      },
      {
        key: '/ai/chatbot-simulator',
        icon: <SendOutlined />,
        label: '对话模拟器'
      },
      {
        key: '/tools/notification-template',
        icon: <BellOutlined />,
        label: '通知模板'
      },
      {
        key: '/tools/pipeline',
        icon: <ShareAltOutlined />,
        label: 'Data Pipeline'
      },
      {
        key: '/tools/report-template',
        icon: <FileTextOutlined />,
        label: '报告模板'
      },
      {
        key: '/tools/graphql',
        icon: <ConsoleSqlOutlined />,
        label: 'GraphQL'
      },
      {
        key: '/tools/es-search',
        icon: <SearchOutlined />,
        label: 'ES 搜索'
      }
    ]
  },
  {
    key: '/system/api-lifecycle',
    icon: <ApiOutlined />,
    label: 'API 生命周期'
  },
  {
    key: 'knowledge',
    icon: <NodeIndexOutlined />,
    label: '知识管理',
    children: [
      {
        key: '/knowledge/graph-builder',
        icon: <NodeIndexOutlined />,
        label: '知识图谱构建器'
      },
      {
        key: '/knowledge/graph-explore',
        icon: <SearchOutlined />,
        label: '图谱探索'
      }
    ]
  },
  {
    key: 'ai-lifecycle',
    icon: <ThunderboltOutlined />,
    label: 'AI 生命周期',
    children: [
      {
        key: '/ai/model-pipeline',
        icon: <NodeIndexOutlined />,
        label: '模型编排'
      },
      {
        key: '/ai/pipeline-builder',
        icon: <AppstoreOutlined />,
        label: '流水线构建'
      }
    ]
  }
]

interface SidebarProps {
  /** 移动端 Drawer 是否打开 */
  mobileMenuOpen?: boolean
  /** 移动端 Drawer 关闭回调 */
  onMobileMenuClose?: () => void
}

function Sidebar({ mobileMenuOpen, onMobileMenuClose }: SidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { isMobileMode } = useMobileMenu()

  const handleMenuClick = ({ key }: { key: string }) => {
    // 移动端点击菜单项后关闭 Drawer
    if (isMobileMode && onMobileMenuClose) {
      onMobileMenuClose()
    }
    navigate(key)
  }

  const handleMobileMenuClose = () => {
    onMobileMenuClose?.()
  }

  // Logo 区域
  const logoContent = (
    <div
      style={{
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1890ff',
        borderBottom: '1px solid #f0f0f0'
      }}
    >
      AI 管理平台
    </div>
  )

  // 菜单内容
  const menuContent = (
    <Menu
      mode="inline"
      selectedKeys={[location.pathname]}
      items={menuItems}
      onClick={handleMenuClick}
      style={{ borderRight: 0 }}
    />
  )

  // 移动端：渲染为 Drawer
  if (isMobileMode) {
    return (
      <Drawer
        title={logoContent}
        placement="left"
        width={280}
        open={mobileMenuOpen}
        onClose={handleMobileMenuClose}
        closable={false}
        styles={{
          header: { padding: 0, borderBottom: '1px solid #f0f0f0' },
          body: { padding: 0 }
        }}
        className="mobile-sidebar-drawer"
      >
        {menuContent}
      </Drawer>
    )
  }

  // 桌面端：渲染为 Sider
  return (
    <Sider
      breakpoint="lg"
      collapsedWidth="0"
      style={{
        background: '#fff',
        borderRight: '1px solid #f0f0f0',
        overflow: 'auto',
        height: '100vh',
        position: 'sticky',
        top: 0,
        left: 0,
      }}
    >
      {logoContent}
      {menuContent}
    </Sider>
  )
}

export default Sidebar
