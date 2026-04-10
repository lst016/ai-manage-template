import {Card, Col, Row, Space, Typography} from 'antd'
import {
  AlertOutlined,
  ApiOutlined,
  DeploymentUnitOutlined,
  ExperimentOutlined,
  FieldTimeOutlined,
  RadarChartOutlined,
} from '@ant-design/icons'
import {useNavigate} from 'react-router-dom'
import {definePageMeta} from '@/hooks'

definePageMeta({
  path: 'ops',
  title: 'OPS 运营中心',
  isMenu: true,
  icon: <DeploymentUnitOutlined />,
})

const entries = [
  {
    title: '可观测性',
    desc: '指标、告警、渠道和事件中心。',
    icon: <RadarChartOutlined style={{fontSize: 20}} />,
    path: '/ops/observability',
  },
  {
    title: '事件管理',
    desc: '事件生命周期、时间线和复盘。',
    icon: <AlertOutlined style={{fontSize: 20}} />,
    path: '/ops/incidents',
  },
  {
    title: 'Feature Flag',
    desc: '灰度开关、受众命中和实验分析。',
    icon: <ExperimentOutlined style={{fontSize: 20}} />,
    path: '/ops/feature-flags',
  },
  {
    title: '命令审计',
    desc: '命令执行记录与结果汇总。',
    icon: <FieldTimeOutlined style={{fontSize: 20}} />,
    path: '/ops/command-audit',
  },
  {
    title: '会话管理',
    desc: '在线会话排查与强制登出。',
    icon: <DeploymentUnitOutlined style={{fontSize: 20}} />,
    path: '/ops/sessions',
  },
  {
    title: 'API 变更',
    desc: '接口变更登记、Breaking Change 跟踪。',
    icon: <ApiOutlined style={{fontSize: 20}} />,
    path: '/ops/api-change-log',
  },
]

export default function OpsIndexPage() {
  const navigate = useNavigate()

  return (
    <Space direction="vertical" size={16} style={{width: '100%'}}>
      <Typography.Title level={3} style={{margin: 0}}>OPS 运营中心</Typography.Title>
      <Typography.Text type="secondary">
        V30.0 前端入口页，汇总可观测性、事件管理、Feature Flag 与运维增强能力。
      </Typography.Text>
      <Row gutter={[16, 16]}>
        {entries.map((entry) => (
          <Col xs={24} md={12} xl={8} key={entry.path}>
            <Card hoverable onClick={() => navigate(entry.path)}>
              <Space direction="vertical" size={8} style={{width: '100%'}}>
                <Space>{entry.icon}<Typography.Text strong>{entry.title}</Typography.Text></Space>
                <Typography.Text type="secondary">{entry.desc}</Typography.Text>
              </Space>
            </Card>
          </Col>
        ))}
      </Row>
    </Space>
  )
}
