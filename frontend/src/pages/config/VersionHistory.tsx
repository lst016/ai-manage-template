import React, { useState, useEffect } from 'react'
import { Table, Button, Space, Modal, message, Tag, Descriptions, Empty } from 'antd'
import { RollbackOutlined, EyeOutlined } from '@ant-design/icons'
import { getVersions, getVersionDetail, rollbackVersion } from '@/api/config'

interface VersionRecord {
  id: number
  pageKey: string
  version: number
  configSnapshot: string
  changeType: string
  createdBy: string
  createdAt: string
}

interface VersionHistoryProps {
  pageKey: string
}

const VersionHistory: React.FC<VersionHistoryProps> = ({ pageKey }) => {
  const [versions, setVersions] = useState<VersionRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [selectedVersion, setSelectedVersion] = useState<VersionRecord | null>(null)

  useEffect(() => {
    loadVersions()
  }, [pageKey])

  const loadVersions = async () => {
    try {
      setLoading(true)
      const res = await getVersions(pageKey)
      if (res.code === 200 && res.data) {
        setVersions(res.data)
      } else {
        message.error(res.message || '获取版本历史失败')
      }
    } catch (err: any) {
      message.error(err.message || '获取版本历史失败')
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetail = async (record: VersionRecord) => {
    try {
      const res = await getVersionDetail(pageKey, record.version)
      if (res.code === 200 && res.data) {
        setSelectedVersion(res.data)
        setDetailModalVisible(true)
      } else {
        message.error(res.message || '获取版本详情失败')
      }
    } catch (err: any) {
      message.error(err.message || '获取版本详情失败')
    }
  }

  const handleRollback = async (version: number) => {
    Modal.confirm({
      title: '确认回滚',
      content: `确定要回滚到版本 ${version} 吗？`,
      onOk: async () => {
        try {
          const res = await rollbackVersion(pageKey, version)
          if (res.code === 200) {
            message.success('回滚成功')
            loadVersions()
          } else {
            message.error(res.message || '回滚失败')
          }
        } catch (err: any) {
          message.error(err.message || '回滚失败')
        }
      }
    })
  }

  const getChangeTypeTag = (type: string) => {
    const colorMap: Record<string, string> = {
      'create': 'green',
      'update': 'blue',
      'rollback': 'orange',
      'import': 'purple'
    }
    const labelMap: Record<string, string> = {
      'create': '创建',
      'update': '更新',
      'rollback': '回滚',
      'import': '导入'
    }
    return <Tag color={colorMap[type] || 'default'}>{labelMap[type] || type}</Tag>
  }

  const formatJson = (jsonStr: string) => {
    try {
      const parsed = typeof jsonStr === 'string' ? JSON.parse(jsonStr) : jsonStr
      return JSON.stringify(parsed, null, 2)
    } catch {
      return jsonStr
    }
  }

  const columns = [
    {
      title: '版本',
      dataIndex: 'version',
      key: 'version',
      width: 80,
      render: (v: number) => <Tag color="blue">v{v}</Tag>
    },
    {
      title: '变更类型',
      dataIndex: 'changeType',
      key: 'changeType',
      width: 100,
      render: (type: string) => getChangeTypeTag(type)
    },
    {
      title: '操作人',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 120
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180
    },
    {
      title: '操作',
      key: 'actions',
      width: 160,
      render: (_: any, record: VersionRecord) => (
        <Space size="small">
          <Button
            size="small"
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          <Button
            size="small"
            type="link"
            icon={<RollbackOutlined />}
            onClick={() => handleRollback(record.version)}
          >
            回滚
          </Button>
        </Space>
      )
    }
  ]

  if (loading) {
    return <div style={{ padding: 20, textAlign: 'center' }}>加载中...</div>
  }

  if (versions.length === 0) {
    return <Empty description="暂无版本历史" />
  }

  return (
    <div>
      <Table
        columns={columns}
        dataSource={versions}
        rowKey="id"
        size="small"
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={`版本详情 - v${selectedVersion?.version}`}
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
          <Button
            key="rollback"
            type="primary"
            icon={<RollbackOutlined />}
            onClick={() => {
              setDetailModalVisible(false)
              handleRollback(selectedVersion!.version)
            }}
          >
            回滚至此版本
          </Button>
        ]}
        width={700}
      >
        {selectedVersion && (
          <div>
            <Descriptions column={2} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="页面标识">{selectedVersion.pageKey}</Descriptions.Item>
              <Descriptions.Item label="版本号">v{selectedVersion.version}</Descriptions.Item>
              <Descriptions.Item label="变更类型">{getChangeTypeTag(selectedVersion.changeType)}</Descriptions.Item>
              <Descriptions.Item label="操作人">{selectedVersion.createdBy || '-'}</Descriptions.Item>
              <Descriptions.Item label="创建时间" span={2}>{selectedVersion.createdAt}</Descriptions.Item>
            </Descriptions>
            <div style={{ marginBottom: 8, fontWeight: 500 }}>配置快照：</div>
            <pre
              style={{
                background: '#f5f5f5',
                padding: 12,
                borderRadius: 4,
                maxHeight: 400,
                overflow: 'auto',
                fontSize: 12
              }}
            >
              {formatJson(selectedVersion.configSnapshot)}
            </pre>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default VersionHistory
