import {useEffect, useState} from 'react'
import {Button, Card, Col, Drawer, Input, Row, Space, Statistic, Table, message} from 'antd'
import {ReloadOutlined} from '@ant-design/icons'
import type {ColumnsType} from 'antd/es/table'
import {definePageMeta} from '@/hooks'
import {getCommandAuditStats, listCommandAudits} from '@/api/commandAudit'
import type {CommandAudit} from '@/api/commandAudit'
import {formatDateTime} from '@/api/opsCommon'

definePageMeta({
  path: 'ops/command-audit',
  title: '命令审计',
  parent: 'ops',
  isMenu: true,
})

export default function CommandAuditPage() {
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getCommandAuditStats>> | null>(null)
  const [audits, setAudits] = useState<CommandAudit[]>([])
  const [total, setTotal] = useState(0)
  const [selectedAudit, setSelectedAudit] = useState<CommandAudit | null>(null)
  const [filters, setFilters] = useState<{userId?: string; sessionId?: string; commandType?: string; page: number; pageSize: number}>({page: 1, pageSize: 10})

  const fetchData = async () => {
    setLoading(true)
    try {
      const [statsResponse, page] = await Promise.all([
        getCommandAuditStats(),
        listCommandAudits({
          userId: filters.userId ? Number(filters.userId) : undefined,
          sessionId: filters.sessionId || undefined,
          commandType: filters.commandType || undefined,
          page: filters.page,
          pageSize: filters.pageSize,
        }),
      ])
      setStats(statsResponse)
      setAudits(page.items)
      setTotal(page.total)
    } catch {
      message.error('加载命令审计失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [filters.userId, filters.sessionId, filters.commandType, filters.page, filters.pageSize])

  const columns: ColumnsType<CommandAudit> = [
    {title: '用户', dataIndex: 'userName', key: 'userName', width: 120},
    {title: '会话', dataIndex: 'sessionId', key: 'sessionId', width: 180},
    {title: '类型', dataIndex: 'commandType', key: 'commandType', width: 120},
    {title: '命令', dataIndex: 'commandText', key: 'commandText'},
    {title: '结果', dataIndex: 'resultStatus', key: 'resultStatus', width: 120},
    {title: '耗时(ms)', dataIndex: 'executionTimeMs', key: 'executionTimeMs', width: 110},
    {title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 180, render: (value: string) => formatDateTime(value)},
    {
      title: '操作',
      key: 'action',
      width: 90,
      render: (_, record) => <Button type="link" size="small" onClick={() => setSelectedAudit(record)}>详情</Button>,
    },
  ]

  return (
    <Space direction="vertical" size={16} style={{width: '100%'}}>
      <Row gutter={[16, 16]}>
        <Col xs={12} lg={6}><Card><Statistic title="总命令数" value={stats?.total ?? 0} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="成功" value={stats?.success ?? 0} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="失败" value={stats?.failed ?? 0} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="超时" value={stats?.timeout ?? 0} /></Card></Col>
      </Row>

      <Card
        title="命令审计"
        extra={
          <Space>
            <Input placeholder="用户 ID" value={filters.userId} onChange={(event) => setFilters((prev) => ({...prev, userId: event.target.value, page: 1}))} style={{width: 120}} />
            <Input placeholder="会话 ID" value={filters.sessionId} onChange={(event) => setFilters((prev) => ({...prev, sessionId: event.target.value, page: 1}))} style={{width: 180}} />
            <Input placeholder="命令类型" value={filters.commandType} onChange={(event) => setFilters((prev) => ({...prev, commandType: event.target.value, page: 1}))} style={{width: 140}} />
            <Button icon={<ReloadOutlined />} onClick={fetchData}>刷新</Button>
          </Space>
        }
      >
        <Table
          rowKey="id"
          columns={columns}
          dataSource={audits}
          loading={loading}
          pagination={{
            current: filters.page,
            pageSize: filters.pageSize,
            total,
            onChange: (page, pageSize) => setFilters((prev) => ({...prev, page, pageSize})),
          }}
        />
      </Card>

      <Drawer title="审计详情" width={560} open={!!selectedAudit} onClose={() => setSelectedAudit(null)}>
        {selectedAudit ? (
          <Space direction="vertical" size={12} style={{width: '100%'}}>
            <Card size="small" title="命令内容">{selectedAudit.commandText || '-'}</Card>
            <Card size="small" title="执行结果">
              <div>状态：{selectedAudit.resultStatus || '-'}</div>
              <div>摘要：{selectedAudit.resultSummary || '-'}</div>
              <div>耗时：{selectedAudit.executionTimeMs ?? '-'} ms</div>
            </Card>
            <Card size="small" title="上下文">
              <div>用户：{selectedAudit.userName || selectedAudit.userId || '-'}</div>
              <div>会话：{selectedAudit.sessionId || '-'}</div>
              <div>目标资源：{selectedAudit.targetResource || '-'}</div>
              <div>客户端 IP：{selectedAudit.clientIp || '-'}</div>
              <div>创建时间：{formatDateTime(selectedAudit.createdAt)}</div>
            </Card>
          </Space>
        ) : null}
      </Drawer>
    </Space>
  )
}
