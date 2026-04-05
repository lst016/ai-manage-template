import React, { useState, useEffect } from 'react'
import { Table, Button, Space, Modal, message, Dropdown, Menu, Card, Timeline, Tag, Empty, Tabs, Drawer } from 'antd'
import { DownloadOutlined, UploadOutlined, HistoryOutlined, RollbackOutlined, InfoCircleOutlined, ExperimentOutlined } from '@ant-design/icons'
import { getPages, getPageHistory, rollbackPage, getPageExport, importPage, getConfigRecommend } from '@/api/config'
import type { PageConfig } from '@/api/config'
import VersionHistory from './VersionHistory'

// 扩展 PageConfig 以包含 configVersion
interface PageConfigEx extends PageConfig {
  configVersion?: number
}

// 历史列表组件
const HistoryList: React.FC<{ pageKey: string }> = ({ pageKey }) => {
  const [history, setHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHistory()
  }, [pageKey])

  const loadHistory = async () => {
    try {
      setLoading(true)
      const res = await getPageHistory(pageKey)
      if (res.code === 200 && res.data) {
        setHistory(res.data)
      } else {
        message.error(res.message || '获取历史失败')
      }
    } catch (err: any) {
      message.error(err.message || '获取历史失败')
    } finally {
      setLoading(false)
    }
  }

  const handleRollback = async (version: number) => {
    try {
      const res = await rollbackPage(pageKey, version)
      if (res.code === 200) {
        message.success('回滚成功')
        loadHistory()
      } else {
        message.error(res.message || '回滚失败')
      }
    } catch (err: any) {
      message.error(err.message || '回滚失败')
    }
  }

  if (loading) {
    return <div style={{ padding: 20, textAlign: 'center' }}>加载中...</div>
  }

  if (history.length === 0) {
    return <Empty description="暂无历史记录" />
  }

  return (
    <div style={{ maxHeight: 400, overflow: 'auto' }}>
      <Timeline mode="left" style={{ margin: '16px 0' }}>
        {history.map((item, index) => (
          <Timeline.Item
            key={index}
            color={index === 0 ? 'blue' : 'gray'}
            label={
              <div>
                <Tag color={index === 0 ? 'blue' : 'default'}>v{item.version}</Tag>
                <div style={{ fontSize: 12, color: '#999' }}>{item.updateTime}</div>
              </div>
            }
          >
            <div style={{ padding: '8px 0' }}>
              {index === 0 && <Tag color="green">当前版本</Tag>}
              {index > 0 && (
                <Button
                  size="small"
                  type="link"
                  icon={<RollbackOutlined />}
                  onClick={() => handleRollback(item.version)}
                >
                  回滚至此
                </Button>
              )}
            </div>
          </Timeline.Item>
        ))}
      </Timeline>
    </div>
  )
}

const ConfigManagement: React.FC = () => {
  const [configs, setConfigs] = useState<PageConfigEx[]>([])
  const [loading, setLoading] = useState(false)
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [selectedPageKey, setSelectedPageKey] = useState<string>('')
  const [activeTab, setActiveTab] = useState<string>('history')

  useEffect(() => {
    loadConfigs()
  }, [])

  // 加载配置列表
  const loadConfigs = async () => {
    try {
      setLoading(true)
      const res = await getPages()
      if (res.code === 200 && res.data) {
        // 补充 configVersion 字段
        const configsEx: PageConfigEx[] = res.data.map((c: any) => ({
          ...c,
          configVersion: (c as any).configVersion || (c as any).version || 1
        }))
        setConfigs(configsEx)
      } else {
        message.error(res.message || '获取配置列表失败')
      }
    } catch (err: any) {
      message.error(err.message || '获取配置列表失败')
    } finally {
      setLoading(false)
    }
  }

  // 导出配置
  const handleExport = async (pageKey: string) => {
    try {
      const res = await getPageExport(pageKey)
      if (res.code === 200 && res.data) {
        const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${pageKey}.json`
        a.click()
        URL.revokeObjectURL(url)
        message.success('导出成功')
      } else {
        message.error(res.message || '导出失败')
      }
    } catch (err: any) {
      message.error(err.message || '导出失败')
    }
  }

  // 导入配置
  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        try {
          const text = await file.text()
          const data = JSON.parse(text)
          const res = await importPage(data)
          if (res.code === 200) {
            message.success('导入成功')
            loadConfigs()
          } else {
            message.error(res.message || '导入失败')
          }
        } catch (err: any) {
          message.error(err.message || '导入失败')
        }
      }
    }
    input.click()
  }

  // 查看历史（打开抽屉）
  const handleShowHistory = (pageKey: string) => {
    setSelectedPageKey(pageKey)
    setActiveTab('history')
    setDrawerVisible(true)
  }

  // 回滚（快速版本选择）
  const handleRollback = async (pageKey: string, version: number) => {
    try {
      const res = await rollbackPage(pageKey, version)
      if (res.code === 200) {
        message.success('回滚成功')
        loadConfigs()
      } else {
        message.error(res.message || '回滚失败')
      }
    } catch (err: any) {
      message.error(err.message || '回滚失败')
    }
  }

  const columns = [
    { title: '页面标识', dataIndex: 'pageKey', key: 'pageKey' },
    { title: '页面名称', dataIndex: 'pageName', key: 'pageName' },
    { title: '数据源ID', dataIndex: 'datasourceId', key: 'datasourceId' },
    { 
      title: '版本', 
      dataIndex: 'configVersion', 
      key: 'configVersion',
      render: (v: number) => <Tag color="blue">v{v || 1}</Tag>
    },
    {
      title: '操作',
      key: 'actions',
      width: 280,
      render: (_: any, record: PageConfigEx) => (
        <Space size="small">
          <Button 
            size="small" 
            icon={<HistoryOutlined />} 
            onClick={() => handleShowHistory(record.pageKey!)}
          >
            历史
          </Button>
          <Button 
            size="small" 
            icon={<DownloadOutlined />} 
            onClick={() => handleExport(record.pageKey!)}
          >
            导出
          </Button>
          <Dropdown
            overlay={
              <Menu>
                {Array.from({ length: Math.min((record.configVersion || 1) - 1, 5) }, (_, i) => {
                  const v = record.configVersion! - i - 1
                  if (v < 1) return null
                  return (
                    <Menu.Item 
                      key={v} 
                      onClick={() => handleRollback(record.pageKey!, v)}
                    >
                      回滚到 v{v}
                    </Menu.Item>
                  )
                })}
                {((record.configVersion || 1) - 1) > 5 && (
                  <Menu.Item disabled>
                    仅显示最近5个版本
                  </Menu.Item>
                )}
                {((record.configVersion || 1) <= 1) && (
                  <Menu.Item disabled>
                    暂无历史版本
                  </Menu.Item>
                )}
              </Menu>
            }
            trigger={['click']}
          >
            <Button size="small" icon={<RollbackOutlined />}>回滚</Button>
          </Dropdown>
        </Space>
      )
    }
  ]

  return (
    <div style={{ padding: 24, background: '#fff' }}>
      <Card 
        title="页面配置管理" 
        extra={
          <Space>
            <Button icon={<UploadOutlined />} onClick={handleImport}>
              导入配置
            </Button>
            <Button icon={<InfoCircleOutlined />} onClick={() => message.info('点击导出按钮下载 JSON 配置文件')}>
              帮助
            </Button>
          </Space>
        }
      >
        <Table 
          columns={columns} 
          dataSource={configs} 
          rowKey="id" 
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* 版本历史抽屉（包含 AI 推荐 Tab） */}
      <Drawer
        title={`配置详情 - ${selectedPageKey}`}
        placement="right"
        width={700}
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'history',
              label: <span><HistoryOutlined />版本历史</span>,
              children: selectedPageKey ? <VersionHistory pageKey={selectedPageKey} /> : null
            },
            {
              key: 'recommend',
              label: <span><ExperimentOutlined />AI 推荐</span>,
              children: selectedPageKey ? <AIRecommendPanel pageKey={selectedPageKey} /> : null
            }
          ]}
        />
      </Drawer>
    </div>
  )
}

// AI 推荐面板组件
const AIRecommendPanel: React.FC<{ pageKey: string }> = ({ pageKey }) => {
  const [recommend, setRecommend] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadRecommend()
  }, [pageKey])

  const loadRecommend = async () => {
    try {
      setLoading(true)
      const res = await getConfigRecommend(pageKey)
      if (res.code === 200 && res.data) {
        setRecommend(res.data)
      }
    } catch (err) {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div style={{ padding: 20, textAlign: 'center' }}>加载中...</div>
  }

  if (!recommend || recommend.totalFeedback === 0) {
    return <Empty description="暂无反馈数据，无法生成推荐" />
  }

  return (
    <div>
      <Card title="反馈统计" size="small" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 16 }}>
          <div><Tag color="green">接受率</Tag> {recommend.acceptRate}%</div>
          <div><Tag color="blue">修改率</Tag> {recommend.modifyRate}%</div>
          <div><Tag color="red">拒绝率</Tag> {recommend.rejectRate}%</div>
          <div><Tag>总反馈</Tag> {recommend.totalFeedback}</div>
        </div>
      </Card>

      <Card title="高分配置推荐" size="small">
        {recommend.topRatedConfigs && recommend.topRatedConfigs.length > 0 ? (
          <div>
            {recommend.topRatedConfigs.map((item: any, index: number) => (
              <div key={index} style={{ marginBottom: 12, padding: 8, border: '1px solid #f0f0f0', borderRadius: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <Tag color="gold">评分 {item.rating}</Tag>
                  <Tag>{item.feedbackType === 'accept' ? '直接接受' : item.feedbackType === 'modify' ? '修改后使用' : '其他'}</Tag>
                </div>
                <pre style={{ fontSize: 11, background: '#fafafa', padding: 8, borderRadius: 4, maxHeight: 150, overflow: 'auto' }}>
                  {item.configSnapshot ? (() => {
                    try { return JSON.stringify(JSON.parse(item.configSnapshot), null, 2) } catch { return item.configSnapshot }
                  })() : '无配置快照'}
                </pre>
              </div>
            ))}
          </div>
        ) : (
          <Empty description="暂无高分配置" />
        )}
      </Card>
    </div>
  )
}

export default ConfigManagement
