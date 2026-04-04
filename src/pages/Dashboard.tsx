import { Card, Row, Col, Statistic, Button, Space } from 'antd'
import { UserOutlined, ShoppingOutlined, DollarOutlined, RobotOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { usePageMeta } from '@/hooks/usePageMeta'
import { definePageMeta } from '@/hooks'
import { DashboardOutlined } from '@ant-design/icons'

definePageMeta({ path: 'dashboard', title: '首页', isMenu: true , icon: <DashboardOutlined />})

export default function Dashboard() {
  const { title } = usePageMeta()
  const navigate = useNavigate()

  return (
    <>
      <h1>{title}</h1>
      <Row gutter={[16, 16]}>
        <Col span={8}>
          <Card>
            <Statistic title="用户数" value={1128} prefix={<UserOutlined />} />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic title="订单数" value={93} prefix={<ShoppingOutlined />} />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic title="收入" value={112893} prefix={<DollarOutlined />} precision={2} />
          </Card>
        </Col>
      </Row>
      
      <Card style={{ marginTop: 24 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <h3>🚀 AI 功能测试</h3>
          <Button 
            type="primary" 
            icon={<RobotOutlined />} 
            size="large"
            onClick={() => navigate('/aiDynamic')}
          >
            测试 AI 动态表格
          </Button>
        </Space>
      </Card>
    </>
  )
}
