import React from 'react'
import { Drawer, Menu } from 'antd'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  HomeOutlined,
  AppstoreOutlined,
  SettingOutlined,
  DatabaseOutlined,
  ApiOutlined,
  FileTextOutlined,
  AppstoreAddOutlined,
  ShopOutlined,
  ToolOutlined,
  BellOutlined,
  HealthOutlined,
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
  LikeOutlined
} from '@ant-design/icons'
import { useMobileMenu } from '../../hooks/useMobileMenu'

const menuItems = [
  {
    key: '/home',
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
        icon: <ApiOutlined />,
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
        key: '/ops/health',
        icon: <HealthOutlined />,
        label: '系统健康'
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
        key: '/system/permission',
        icon: <LockOutlined />,
        label: '权限管理'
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
        key: '/tools/notification-template',
        icon: <BellOutlined />,
        label: '通知模板'
      }
    ]
  }
]

/**
 * 移动端侧边栏 Drawer
 * 从左侧滑入的抽屉式菜单
 */
function MobileSidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { mobileMenuOpen, closeMobileMenu, isMobileMode } = useMobileMenu()

  // 非移动端不渲染
  if (!isMobileMode) {
    return null
  }

  const handleMenuClick = ({ key }: { key: string }) => {
    closeMobileMenu()
    navigate(key)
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

  return (
    <Drawer
      title={logoContent}
      placement="left"
      width={280}
      open={mobileMenuOpen}
      onClose={closeMobileMenu}
      closable={false}
      styles={{
        header: { padding: 0, borderBottom: '1px solid #f0f0f0' },
        body: { padding: 0 }
      }}
      className="mobile-sidebar-drawer"
    >
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={handleMenuClick}
        style={{ borderRight: 0 }}
      />
    </Drawer>
  )
}

export default MobileSidebar
