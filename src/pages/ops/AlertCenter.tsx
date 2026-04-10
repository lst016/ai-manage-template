import {useEffect, useState} from 'react'
import {Button, Card, Col, Drawer, Row, Select, Space, Statistic, Table, message} from 'antd'
import {CheckCircleOutlined, NotificationOutlined, ReloadOutlined} from '@ant-design/icons'
import type {ColumnsType} from 'antd/es/table'
import {definePageMeta} from '@/hooks'
import AlertBadge, {AlertStatusBadge} from '@/components/observability/AlertBadge'
import {acknowledgeAlertEvent, getAlertStats, listAlertEvents, resolveAlertEvent} from '@/api/alert'
import type {AlertEvent, AlertStatus} from '@/api/alert'
import {formatDateTime} from '@/api/opsCommon'

definePageMeta({
  path: 'ops/alert-center',
  title: '告警中心',
  parent: 'ops',
  isMenu: true,
})

export default function AlertCenter() {
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getAlertStats>> | null>(null)
  const [events, setEvents] = useState<Awaited<ReturnType<typeof listAlertEvents>>['items']>([])
  const [total, setTotal] = useState(0)
  const [selectedEvent, setSelectedEvent] = useState<AlertEvent | null>(null)
  const [filters, setFilters] = useState<{status?: AlertStatus; page: number; pageSize: number}>({page: 1, pageSize: 10})

  const fetchData = async () => {
    setLoading(true)
    try {
      const [statsResponse, eventPage] = await Promise.all([
        getAlertStats(),
        listAlertEvents(filters),
      ])
      setStats(statsResponse)
      setEvents(eventPage.items)
      setTotal(eventPage.total)
    } catch {
      message.error('加载告警中心失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [filters.page, filters.pageSize, filters.status])

  const columns: ColumnsType<AlertEvent> = [
    {
      title: '告警',
      key: 'alertName',
      render: (_, record) => record.alertName || record.ruleName || record.eventKey || '-',
    },
    {
      title: '级别',
      dataIndex: 'severity',
      key: 'severity',
      width: 110,
      render: (severity: string) => <AlertBadge severity={severity} size="small" />,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: string) => <AlertStatusBadge status={status} size="small" />,
    },
    {title: '指标键', dataIndex: 'metricKey', key: 'metricKey', width: 180},
    {title: '触发时间', dataIndex: 'createdAt', key: 'createdAt', width: 180, render: (value: string) => formatDateTime(value)},
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" onClick={() => setSelectedEvent(record)}>详情</Button>
          {record.status === 'FIRING' ? (
            <>
              <Button type="link" size="small" onClick={() => record.id ? acknowledgeAlertEvent(record.id).then(fetchData) : undefined}>确认</Button>
              <Button type="link" size="small" onClick={() => record.id ? resolveAlertEvent(record.id).then(fetchData) : undefined}>解决</Button>
            </>
          ) : null}
        </Space>
      ),
    },
  ]

  return (
    <Space direction="vertical" size={16} style={{width: '100%'}}>
      <Row gutter={[16, 16]}>
        <Col xs={12} lg={6}><Card><Statistic title="总告警" value={stats?.total ?? 0} prefix={<NotificationOutlined />} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="触发中" value={stats?.firing ?? 0} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="已确认" value={stats?.acknowledged ?? 0} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="已解决" value={stats?.resolved ?? 0} prefix={<CheckCircleOutlined />} /></Card></Col>
      </Row>

      <Card
        title="告警中心"
        extra={
          <Space>
            <Select
              allowClear
              placeholder="状态筛选"
              style={{width: 160}}
              options={[
                {label: '触发中', value: 'FIRING'},
                {label: '已确认', value: 'ACKNOWLEDGED'},
                {label: '已解决', value: 'RESOLVED'},
              ]}
              onChange={(status) => setFilters((prev) => ({...prev, status: status as AlertStatus | undefined, page: 1}))}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchData}>刷新</Button>
          </Space>
        }
      >
        <Table
          rowKey="id"
          columns={columns}
          dataSource={events}
          loading={loading}
          pagination={{
            current: filters.page,
            pageSize: filters.pageSize,
            total,
            onChange: (page, pageSize) => setFilters((prev) => ({...prev, page, pageSize})),
          }}
        />
      </Card>

      <Drawer title="告警详情" open={!!selectedEvent} width={520} onClose={() => setSelectedEvent(null)}>
        {selectedEvent ? (
          <Space direction="vertical" size={12} style={{width: '100%'}}>
            <Card size="small" title={selectedEvent.alertName || selectedEvent.ruleName || selectedEvent.eventKey}>
              <Space wrap>
                <AlertBadge severity={selectedEvent.severity} />
                <AlertStatusBadge status={selectedEvent.status} />
              </Space>
              <div style={{marginTop: 12}}>指标键：{selectedEvent.metricKey || '-'}</div>
              <div>当前值：{selectedEvent.currentValue ?? '-'}</div>
              <div>阈值：{selectedEvent.thresholdValue ?? '-'}</div>
              <div>触发时间：{formatDateTime(selectedEvent.createdAt)}</div>
            </Card>
            <Card size="small" title="消息内容">{selectedEvent.message || '-'}</Card>
            <Card size="small" title="标签">{selectedEvent.labels || '-'}</Card>
          </Space>
        ) : null}
      </Drawer>
    </Space>
  )
}
