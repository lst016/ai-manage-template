import { useState } from 'react'
import { Table, Button, Tag, message, Drawer, Descriptions, Tabs, Card, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { EyeOutlined, ExportOutlined } from '@ant-design/icons'
import { definePageMeta } from '@/hooks'
import type { AuditLog } from '@/types/models'

definePageMeta({ path: 'system/listAuditLog', title: '审计日志', parent: 'system', isMenu: true })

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

const operationTypeMap: Record<string, string> = {
  CREATE: '新增', UPDATE: '修改', DELETE: '删除', QUERY: '查询',
  EXPORT: '导出', LOGIN: '登录', LOGOUT: '登出',
}
const operationTypeColor: Record<string, string> = {
  CREATE: 'green', UPDATE: 'blue', DELETE: 'red', QUERY: 'default', EXPORT: 'orange', LOGIN: 'purple', LOGOUT: 'gray',
}

export default function AuditLogPage() {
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
      // TODO: 替换为真实导出 API
      message.success('导出成功（模拟）')
    } finally {
      setExportLoading(false)
    }
  }

  const columns: ColumnsType<AuditLog> = [
    { title: '用户名', dataIndex: 'username', width: 120 },
    {
      title: '操作类型', dataIndex: 'operationType', width: 100,
      render: (_, record) => (
        <Tag color={operationTypeColor[record.operationType ?? ''] ?? 'default'}>
          {operationTypeMap[record.operationType ?? ''] ?? record.operationType}
        </Tag>
      ),
    },
    { title: '操作模块', dataIndex: 'operationModule', width: 120 },
    { title: '操作描述', dataIndex: 'operationDesc', ellipsis: true },
    { title: '请求URL', dataIndex: 'requestUrl', ellipsis: true },
    { title: '响应码', dataIndex: 'responseCode', width: 90 },
    { title: 'IP地址', dataIndex: 'ipAddress', width: 130 },
    {
      title: '执行时长', dataIndex: 'executionTime', width: 110,
      render: (_, record) => (
        <span style={{ color: (record.executionTime ?? 0) > 500 ? '#ff4d4f' : undefined }}>
          {record.executionTime}ms
        </span>
      ),
    },
    {
      title: '状态', dataIndex: 'status', width: 80,
      render: (_, record) => (
        <Tag color={record.status === 1 ? 'success' : 'error'}>
          {record.status === 1 ? '成功' : '失败'}
        </Tag>
      ),
    },
    { title: '操作时间', dataIndex: 'createTime', width: 170, sorter: true },
    {
      title: '操作', width: 100, fixed: 'right',
      render: (_, record) => (
        <Tooltip title="查看详情">
          <Button size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)} />
        </Tooltip>
      ),
    },
  ]

  return (
    <div style={{ height: '100%', padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button icon={<ExportOutlined />} loading={exportLoading} onClick={handleExport}>
          导出Excel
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
        title="审计日志详情"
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
                label: '基本信息',
                children: (
                  <Descriptions column={1} bordered size="small">
                    <Descriptions.Item label="用户名">{currentRecord.username}</Descriptions.Item>
                    <Descriptions.Item label="操作类型">
                      <Tag color={operationTypeColor[currentRecord.operationType ?? '']}>
                        {operationTypeMap[currentRecord.operationType ?? ''] ?? currentRecord.operationType}
                      </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="操作模块">{currentRecord.operationModule}</Descriptions.Item>
                    <Descriptions.Item label="操作描述">{currentRecord.operationDesc}</Descriptions.Item>
                    <Descriptions.Item label="请求方法">{currentRecord.requestMethod}</Descriptions.Item>
                    <Descriptions.Item label="请求URL">{currentRecord.requestUrl}</Descriptions.Item>
                    <Descriptions.Item label="响应码">{currentRecord.responseCode}</Descriptions.Item>
                    <Descriptions.Item label="IP地址">{currentRecord.ipAddress}</Descriptions.Item>
                    <Descriptions.Item label="IP位置">{currentRecord.ipLocation}</Descriptions.Item>
                    <Descriptions.Item label="执行时长">{currentRecord.executionTime}ms</Descriptions.Item>
                    <Descriptions.Item label="操作状态">
                      <Tag color={currentRecord.status === 1 ? 'success' : 'error'}>
                        {currentRecord.status === 1 ? '成功' : '失败'}
                      </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="操作时间">{currentRecord.createTime}</Descriptions.Item>
                    {currentRecord.errorMessage && (
                      <Descriptions.Item label="错误信息">
                        <span style={{ color: '#ff4d4f' }}>{currentRecord.errorMessage}</span>
                      </Descriptions.Item>
                    )}
                  </Descriptions>
                ),
              },
              {
                key: 'request',
                label: '请求信息',
                children: (
                  <Card size="small" title="请求参数" style={{ marginBottom: 16 }}>
                    <pre style={{ maxHeight: 200, overflow: 'auto', fontSize: 12 }}>
                      {currentRecord.requestParams ?? '无'}
                    </pre>
                  </Card>
                ),
              },
              {
                key: 'response',
                label: '响应信息',
                children: (
                  <Card size="small" title="响应Body">
                    <pre style={{ maxHeight: 200, overflow: 'auto', fontSize: 12 }}>
                      {currentRecord.responseBody ?? '无'}
                    </pre>
                  </Card>
                ),
              },
              {
                key: 'env',
                label: '环境信息',
                children: (
                  <Card size="small" title="UserAgent">
                    <pre style={{ maxHeight: 200, overflow: 'auto', fontSize: 12, wordBreak: 'break-all' }}>
                      {currentRecord.userAgent ?? '无'}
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
