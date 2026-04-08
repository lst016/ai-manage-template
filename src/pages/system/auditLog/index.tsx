import { useState } from 'react'
import { Table, Button, Tag, message, Drawer, Descriptions, Tabs, Card, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { EyeOutlined, ExportOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { definePageMeta } from '@/hooks'
import type { AuditLog } from '@/types/models'
import { exportAuditLogs } from '@/api/system'

definePageMeta({ path: 'system/auditLog', title: '审计日志', parent: 'system', isMenu: true })

// 模拟审计日志数据
const mockAuditLogs: AuditLog[] = [
  {
    id: 1, userId: 1, username: 'admin', tenantId: 1,
    operationType: 'CREATE', operationModule: '用户管理', operationDesc: '新增用户',
    requestMethod: 'POST', requestUrl: '/api/user/create',
    requestParams: '{"username":"test","email":"test@example.com"}',
    responseCode: '0', ipAddress: '192.168.1.100', ipLocation: '内网',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    executionTime: 125, status: 1, createTime: '2026-04-05 10:23:45',
  },
  {
    id: 2, userId: 2, username: 'operator', tenantId: 1,
    operationType: 'UPDATE', operationModule: '角色管理', operationDesc: '更新角色权限',
    requestMethod: 'PUT', requestUrl: '/api/role/1/permissions',
    requestParams: '{"permissionCodes":["system:user:list","system:user:create"]}',
    responseCode: '0', ipAddress: '192.168.1.101', ipLocation: '内网',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
    executionTime: 88, status: 1, createTime: '2026-04-05 11:05:22',
  },
  {
    id: 3, userId: 3, username: 'viewer', tenantId: 2,
    operationType: 'DELETE', operationModule: '租户管理', operationDesc: '删除租户',
    requestMethod: 'DELETE', requestUrl: '/api/tenant/5',
    responseCode: '500', ipAddress: '10.0.0.50', ipLocation: '外网',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Safari/604.1',
    executionTime: 203, errorMessage: '删除失败，租户下存在用户', status: 0, createTime: '2026-04-05 14:30:10',
  },
  {
    id: 4, userId: 1, username: 'admin', tenantId: 1,
    operationType: 'QUERY', operationModule: '审计日志', operationDesc: '查询审计日志',
    requestMethod: 'POST', requestUrl: '/api/audit/log/list',
    requestParams: '{"page":1,"pageSize":10}',
    responseCode: '0', ipAddress: '192.168.1.100', ipLocation: '内网',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    executionTime: 56, status: 1, createTime: '2026-04-05 15:00:00',
  },
]

const operationTypeColor: Record<string, string> = {
  CREATE: 'green', UPDATE: 'blue', DELETE: 'red', QUERY: 'default', EXPORT: 'orange', LOGIN: 'purple', LOGOUT: 'gray',
}

export default function AuditLogPage() {
  const { t } = useTranslation()
  const [detailOpen, setDetailOpen] = useState(false)
  const [currentRecord, setCurrentRecord] = useState<AuditLog | null>(null)
  const [exportLoading, setExportLoading] = useState(false)

  const handleViewDetail = (record: AuditLog) => {
    setCurrentRecord(record)
    setDetailOpen(true)
  }

  const handleExport = async () => {
    setExportLoading(true)
    try {
      await exportAuditLogs()
      message.success(t('crudTable.exportSuccess', { count: mockAuditLogs.length }))
    } finally {
      setExportLoading(false)
    }
  }

  const columns: ColumnsType<AuditLog> = [
    { title: t('page.system.auditLog.username'), dataIndex: 'username', width: 120 },
    {
      title: t('page.system.auditLog.operationType'), dataIndex: 'operationType', width: 100,
      render: (_, record) => (
        <Tag color={operationTypeColor[record.operationType ?? ''] ?? 'default'}>
          {t(`page.system.auditLog.opType.${record.operationType?.toLowerCase()}`)}
        </Tag>
      ),
    },
    { title: t('page.system.auditLog.operationModule'), dataIndex: 'operationModule', width: 120 },
    { title: t('page.system.auditLog.operationDesc'), dataIndex: 'operationDesc', ellipsis: true },
    { title: t('page.system.auditLog.requestUrl'), dataIndex: 'requestUrl', ellipsis: true },
    { title: t('page.system.auditLog.responseCode'), dataIndex: 'responseCode', width: 90 },
    { title: t('page.system.auditLog.ipAddress'), dataIndex: 'ipAddress', width: 130 },
    {
      title: t('page.system.auditLog.executionTime'), dataIndex: 'executionTime', width: 110,
      render: (_, record) => (
        <span style={{ color: (record.executionTime ?? 0) > 500 ? '#ff4d4f' : undefined }}>
          {record.executionTime}ms
        </span>
      ),
    },
    {
      title: t('page.system.auditLog.status'), dataIndex: 'status', width: 80,
      render: (_, record) => (
        <Tag color={record.status === 1 ? 'success' : 'error'}>
          {record.status === 1 ? t('page.system.auditLog.success') : t('page.system.auditLog.failure')}
        </Tag>
      ),
    },
    { title: t('page.system.auditLog.operationTime'), dataIndex: 'createTime', width: 170, sorter: true },
    {
      title: t('common.operation'), width: 100, fixed: 'right',
      render: (_, record) => (
        <Tooltip title={t('page.system.auditLog.viewDetail')}>
          <Button size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)} />
        </Tooltip>
      ),
    },
  ]

  return (
    <div style={{ height: '100%', padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button icon={<ExportOutlined />} loading={exportLoading} onClick={handleExport}>
          {t('crudTable.exportExcel')}
        </Button>
      </div>
      <Table<AuditLog>
        rowKey="id"
        columns={columns}
        dataSource={mockAuditLogs}
        pagination={{ pageSize: 10, showSizeChanger: true, showQuickJumper: true }}
        scroll={{ x: 1400 }}
        size="middle"
      />
      <Drawer
        title={t('page.system.auditLog.detailTitle')}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        width={600}
      >
        {currentRecord && (
          <Tabs
            defaultActiveKey="basic"
            items={[
              {
                key: 'basic',
                label: t('page.system.auditLog.basicInfo'),
                children: (
                  <Descriptions column={1} bordered size="small">
                    <Descriptions.Item label={t('page.system.auditLog.username')}>{currentRecord.username}</Descriptions.Item>
                    <Descriptions.Item label={t('page.system.auditLog.operationType')}>
                      <Tag color={operationTypeColor[currentRecord.operationType ?? '']}>
                        {t(`page.system.auditLog.opType.${currentRecord.operationType?.toLowerCase()}`)}
                      </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label={t('page.system.auditLog.operationModule')}>{currentRecord.operationModule}</Descriptions.Item>
                    <Descriptions.Item label={t('page.system.auditLog.operationDesc')}>{currentRecord.operationDesc}</Descriptions.Item>
                    <Descriptions.Item label={t('page.system.auditLog.requestMethod')}>{currentRecord.requestMethod}</Descriptions.Item>
                    <Descriptions.Item label={t('page.system.auditLog.requestUrl')}>{currentRecord.requestUrl}</Descriptions.Item>
                    <Descriptions.Item label={t('page.system.auditLog.responseCode')}>{currentRecord.responseCode}</Descriptions.Item>
                    <Descriptions.Item label={t('page.system.auditLog.ipAddress')}>{currentRecord.ipAddress}</Descriptions.Item>
                    <Descriptions.Item label={t('page.system.auditLog.ipLocation')}>{currentRecord.ipLocation}</Descriptions.Item>
                    <Descriptions.Item label={t('page.system.auditLog.executionTime')}>{currentRecord.executionTime}ms</Descriptions.Item>
                    <Descriptions.Item label={t('page.system.auditLog.operationStatus')}>
                      <Tag color={currentRecord.status === 1 ? 'success' : 'error'}>
                        {currentRecord.status === 1 ? t('page.system.auditLog.success') : t('page.system.auditLog.failure')}
                      </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label={t('page.system.auditLog.operationTime')}>{currentRecord.createTime}</Descriptions.Item>
                    {currentRecord.errorMessage && (
                      <Descriptions.Item label={t('page.system.auditLog.errorMessage')}>
                        <span style={{ color: '#ff4d4f' }}>{currentRecord.errorMessage}</span>
                      </Descriptions.Item>
                    )}
                  </Descriptions>
                ),
              },
              {
                key: 'request',
                label: t('page.system.auditLog.requestInfo'),
                children: (
                  <Card size="small" title={t('page.system.auditLog.requestParams')} style={{ marginBottom: 16 }}>
                    <pre style={{ maxHeight: 200, overflow: 'auto', fontSize: 12 }}>
                      {currentRecord.requestParams ?? t('common.noData')}
                    </pre>
                  </Card>
                ),
              },
              {
                key: 'response',
                label: t('page.system.auditLog.responseInfo'),
                children: (
                  <Card size="small" title={t('page.system.auditLog.responseBody')}>
                    <pre style={{ maxHeight: 200, overflow: 'auto', fontSize: 12 }}>
                      {currentRecord.responseBody ?? t('common.noData')}
                    </pre>
                  </Card>
                ),
              },
              {
                key: 'env',
                label: t('page.system.auditLog.envInfo'),
                children: (
                  <Card size="small" title={t('page.system.auditLog.userAgent')}>
                    <pre style={{ maxHeight: 200, overflow: 'auto', fontSize: 12, wordBreak: 'break-all' }}>
                      {currentRecord.userAgent ?? t('common.noData')}
                    </pre>
                  </Card>
                ),
              },
            ]}
          />
        )}
      </Drawer>
    </div>
  )
}
