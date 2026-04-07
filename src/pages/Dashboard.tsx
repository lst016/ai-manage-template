import { Card, Row, Col, Statistic, Button, Space } from 'antd'
import { UserOutlined, ShoppingOutlined, DollarOutlined, RobotOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { usePageMeta } from '@/hooks/usePageMeta'
import { definePageMeta } from '@/hooks'
import { DashboardOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'

definePageMeta({ path: 'dashboard', title: 'page.dashboard.title', isMenu: true , icon: <DashboardOutlined />})

export default function Dashboard() {
  const { title } = usePageMeta()
  const navigate = useNavigate()
  const { t } = useTranslation()

  return (
    <>
      <h1>{title}</h1>
      <Row gutter={[16, 16]}>
        <Col span={8}>
          <Card>
            <Statistic title={t('page.dashboard.userCount')} value={1128} prefix={<UserOutlined />} />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic title={t('page.dashboard.orderCount')} value={93} prefix={<ShoppingOutlined />} />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic title={t('page.dashboard.revenue')} value={112893} prefix={<DollarOutlined />} precision={2} />
          </Card>
        </Col>
      </Row>
      
      <Card style={{ marginTop: 24 }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <h3>{t('page.dashboard.aiFeatureTest')}</h3>
          <Button 
            type="primary" 
            icon={<RobotOutlined />} 
            size="large"
            onClick={() => navigate('/aiDynamic')}
          >
            {t('page.dashboard.testAiTable')}
          </Button>
        </Space>
      </Card>
    </>
  )
}
