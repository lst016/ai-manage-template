import { useEffect, useState } from 'react'
import dayjs, { Dayjs } from 'dayjs'
import {
  Badge,
  Button,
  Card,
  Drawer,
  Empty,
  List,
  message,
  Radio,
  Select,
  Space,
  Statistic,
  Switch,
  Tag,
  TimePicker,
  Typography
} from 'antd'
import { BellOutlined, SettingOutlined } from '@ant-design/icons'
import {
  NotificationChannel,
  NotificationItem,
  NotificationPreference,
  isNotificationRead,
  notificationHubApi
} from '../../api/notificationHub'

const { Paragraph, Text } = Typography

const CHANNEL_OPTIONS: { label: string; value: NotificationChannel }[] = [
  { label: '系统', value: 'system' },
  { label: '邮件', value: 'email' },
  { label: '企微', value: 'wechat' },
  { label: '钉钉', value: 'dingtalk' }
]

type ReadFilter = 'all' | 'read' | 'unread'

interface PreferenceDraft {
  channel: NotificationChannel
  enabled: boolean
  quietHoursStart: string
  quietHoursEnd: string
}

function formatDateTime(value?: string) {
  if (!value) {
    return '-'
  }

  return value.replace('T', ' ').slice(0, 19)
}

function channelLabel(channel: NotificationChannel) {
  return CHANNEL_OPTIONS.find((item) => item.value === channel)?.label ?? channel
}

function priorityColor(priority: string) {
  switch (priority) {
    case 'high':
      return 'red'
    case 'low':
      return 'default'
    default:
      return 'blue'
  }
}

function priorityLabel(priority: string) {
  switch (priority) {
    case 'high':
      return '高优先级'
    case 'low':
      return '低优先级'
    default:
      return '一般'
  }
}

function toTimeValue(value: string): Dayjs | null {
  const parsed = dayjs(`2000-01-01 ${value}`)
  return parsed.isValid() ? parsed : null
}

function toDraft(preference: NotificationPreference | undefined, channel: NotificationChannel): PreferenceDraft {
  return {
    channel,
    enabled: preference?.enabled ?? true,
    quietHoursStart: preference?.quietHoursStart ?? '22:00',
    quietHoursEnd: preference?.quietHoursEnd ?? '08:00'
  }
}

export default function NotificationHubPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [channelFilter, setChannelFilter] = useState<'all' | NotificationChannel>('all')
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'normal' | 'low'>('all')
  const [readFilter, setReadFilter] = useState<ReadFilter>('all')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsSaving, setSettingsSaving] = useState(false)
  const [preferences, setPreferences] = useState<PreferenceDraft[]>([])

  const loadNotifications = async () => {
    setLoading(true)
    try {
      const [listResult, unreadTotal] = await Promise.all([
        notificationHubApi.list({ page: 0, size: 50 }),
        notificationHubApi.getUnreadCount()
      ])
      setNotifications(listResult.items)
      setUnreadCount(unreadTotal)
    } catch (error) {
      console.error('加载通知失败', error)
      message.error('加载通知失败')
    } finally {
      setLoading(false)
    }
  }

  const loadPreferences = async () => {
    try {
      const result = await Promise.all(
        CHANNEL_OPTIONS.map((item) => notificationHubApi.getPreference(item.value))
      )

      setPreferences(result.map((item, index) => toDraft(item, CHANNEL_OPTIONS[index].value)))
    } catch (error) {
      console.error('加载通知偏好失败', error)
      message.error('加载免打扰设置失败')
    }
  }

  useEffect(() => {
    void loadNotifications()
    void loadPreferences()
  }, [])

  const handleMarkRead = async (id: number) => {
    try {
      await notificationHubApi.markRead(id)
      message.success('通知已标记为已读')
      await loadNotifications()
    } catch (error) {
      console.error('标记已读失败', error)
      message.error('标记已读失败')
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await notificationHubApi.markAllRead()
      message.success('全部通知已标记为已读')
      await loadNotifications()
    } catch (error) {
      console.error('全部已读失败', error)
      message.error('全部已读失败')
    }
  }

  const updatePreference = (channel: NotificationChannel, patch: Partial<PreferenceDraft>) => {
    setPreferences((current) =>
      current.map((item) => (item.channel === channel ? { ...item, ...patch } : item))
    )
  }

  const handleSavePreferences = async () => {
    setSettingsSaving(true)
    try {
      await Promise.all(
        preferences.map((item) =>
          notificationHubApi.savePreference({
            channel: item.channel,
            enabled: item.enabled,
            quietHoursStart: item.quietHoursStart,
            quietHoursEnd: item.quietHoursEnd
          })
        )
      )
      message.success('免打扰设置已保存')
      setSettingsOpen(false)
      await loadPreferences()
    } catch (error) {
      console.error('保存通知偏好失败', error)
      message.error('保存免打扰设置失败')
    } finally {
      setSettingsSaving(false)
    }
  }

  const filteredNotifications = notifications.filter((item) => {
    if (channelFilter !== 'all' && item.channel !== channelFilter) {
      return false
    }

    if (priorityFilter !== 'all' && item.priority !== priorityFilter) {
      return false
    }

    const read = isNotificationRead(item)
    if (readFilter === 'read' && !read) {
      return false
    }

    if (readFilter === 'unread' && read) {
      return false
    }

    return true
  })

  const highPriorityCount = notifications.filter((item) => item.priority === 'high').length
  const channelCount = new Set(notifications.map((item) => item.channel)).size

  return (
    <div style={{ padding: 24 }}>
      <Space direction="vertical" size={16} style={{ display: 'flex' }}>
        <Card
          title={
            <Space>
              <BellOutlined />
              <span>通知聚合中心</span>
            </Space>
          }
          extra={
            <Space>
              <Button icon={<SettingOutlined />} onClick={() => setSettingsOpen(true)}>
                免打扰设置
              </Button>
              <Button onClick={() => void loadNotifications()} loading={loading}>
                刷新
              </Button>
              <Button type="primary" onClick={() => void handleMarkAllRead()}>
                全部已读
              </Button>
            </Space>
          }
        >
          <Space size={16} wrap>
            <Card size="small">
              <Statistic title="通知总数" value={notifications.length} />
            </Card>
            <Card size="small">
              <Statistic title="未读通知" value={unreadCount} />
            </Card>
            <Card size="small">
              <Statistic title="高优先级" value={highPriorityCount} />
            </Card>
            <Card size="small">
              <Statistic title="覆盖渠道" value={channelCount} />
            </Card>
          </Space>
        </Card>

        <Card
          title="聚合通知列表"
          extra={
            <Space wrap>
              <Select
                value={channelFilter}
                style={{ width: 140 }}
                onChange={setChannelFilter}
                options={[
                  { label: '全部渠道', value: 'all' },
                  ...CHANNEL_OPTIONS
                ]}
              />
              <Select
                value={priorityFilter}
                style={{ width: 140 }}
                onChange={setPriorityFilter}
                options={[
                  { label: '全部优先级', value: 'all' },
                  { label: '高优先级', value: 'high' },
                  { label: '一般', value: 'normal' },
                  { label: '低优先级', value: 'low' }
                ]}
              />
              <Radio.Group value={readFilter} onChange={(event) => setReadFilter(event.target.value as ReadFilter)}>
                <Radio.Button value="all">全部</Radio.Button>
                <Radio.Button value="unread">未读</Radio.Button>
                <Radio.Button value="read">已读</Radio.Button>
              </Radio.Group>
            </Space>
          }
          loading={loading}
        >
          {filteredNotifications.length === 0 ? (
            <Empty description="没有符合筛选条件的通知" />
          ) : (
            <List
              itemLayout="vertical"
              dataSource={filteredNotifications}
              renderItem={(item) => {
                const read = isNotificationRead(item)

                return (
                  <List.Item
                    key={item.id}
                    actions={[
                      <Text key="time" type="secondary">
                        {formatDateTime(item.createdAt)}
                      </Text>,
                      !read ? (
                        <Button key="read" type="link" size="small" onClick={() => void handleMarkRead(item.id)}>
                          标记已读
                        </Button>
                      ) : (
                        <Tag key="status" color="default">
                          已读
                        </Tag>
                      )
                    ]}
                  >
                    <Space direction="vertical" size={8} style={{ width: '100%' }}>
                      <Space wrap>
                        <Text strong>{item.title}</Text>
                        <Tag>{channelLabel(item.channel)}</Tag>
                        <Tag color={priorityColor(item.priority)}>{priorityLabel(item.priority)}</Tag>
                        <Badge status={read ? 'default' : 'processing'} text={read ? '已读' : '未读'} />
                        {item.recipient ? <Text type="secondary">{`目标：${item.recipient}`}</Text> : null}
                      </Space>
                      <Paragraph style={{ marginBottom: 0 }}>{item.content || '暂无通知内容'}</Paragraph>
                    </Space>
                  </List.Item>
                )
              }}
            />
          )}
        </Card>
      </Space>

      <Drawer
        title="免打扰设置"
        width={520}
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        extra={
          <Space>
            <Button onClick={() => setSettingsOpen(false)}>取消</Button>
            <Button type="primary" loading={settingsSaving} onClick={() => void handleSavePreferences()}>
              保存设置
            </Button>
          </Space>
        }
      >
        <Space direction="vertical" size={16} style={{ display: 'flex' }}>
          {preferences.map((item) => (
            <Card key={item.channel} size="small" title={`${channelLabel(item.channel)} 通知`}>
              <Space direction="vertical" size={12} style={{ display: 'flex' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text>接收该渠道通知</Text>
                  <Switch
                    checked={item.enabled}
                    onChange={(checked) => updatePreference(item.channel, { enabled: checked })}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <Text type="secondary">免打扰时段</Text>
                  <TimePicker
                    format="HH:mm"
                    value={toTimeValue(item.quietHoursStart)}
                    onChange={(value) =>
                      updatePreference(item.channel, {
                        quietHoursStart: value ? value.format('HH:mm') : '22:00'
                      })
                    }
                  />
                  <Text type="secondary">至</Text>
                  <TimePicker
                    format="HH:mm"
                    value={toTimeValue(item.quietHoursEnd)}
                    onChange={(value) =>
                      updatePreference(item.channel, {
                        quietHoursEnd: value ? value.format('HH:mm') : '08:00'
                      })
                    }
                  />
                </div>
              </Space>
            </Card>
          ))}
        </Space>
      </Drawer>
    </div>
  )
}
