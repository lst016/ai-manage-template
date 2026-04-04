import { definePageMeta } from '@/hooks'
import { useTabQuery } from '@/hooks/useTabContext'

import ChangeDetail from '@/components/template/changeDetail'
import type { Form } from '@/types'

definePageMeta({ path: 'system/list/detail', title: '会话详情', parent: 'system/list', multiOpen: true, hidden: true })

const columns: Form.BaseFormItemConfig[] = [
  {
    title: '规则配置', field: 'rule', children: [
      {
        title: '全局匹配逻辑', field: 'bus', children: [
          { title: '最大匹配数', field: 'max' },
          { title: '固定值', field: 'fixed' },
          { title: '匹配模式', field: 'mode' },
          { title: '超时时间(ms)', field: 'timeout' },
        ]
      },
      {
        title: '优先级策略', field: 'priority', children: [
          { title: '权重', field: 'weight' },
          { title: '排序方式', field: 'sort' },
          { title: '是否启用', field: 'enabled' },
        ]
      },
      { title: '规则版本', field: 'ver' },
    ]
  },
  {
    title: '机器人', field: 'bot', children: [
      { title: '开启状态', field: 'on' },
      { title: '超时时间', field: 'timeout' },
      {
        title: '回复策略', field: 'reply', children: [
          { title: '最大重试次数', field: 'maxRetry' },
          { title: '重试间隔(ms)', field: 'retryDelay' },
          { title: '模板ID', field: 'templateId' },
        ]
      },
      {
        title: '技能配置', field: 'skill', children: [
          { title: '问答开关', field: 'qa' },
          { title: '闲聊开关', field: 'chat' },
          { title: '知识库ID', field: 'kbId' },
        ]
      },
    ]
  },
  {
    title: '携带配置', field: 'carry', children: [
      { title: '类型', field: 'type' },
      { title: '值', field: 'value' },
      { title: '描述', field: 'desc' },
    ]
  },
  {
    title: '通知设置', field: 'notify', children: [
      { title: '渠道', field: 'channel' },
      { title: '接收人', field: 'receiver' },
      {
        title: '触发条件', field: 'trigger', children: [
          { title: '事件类型', field: 'event' },
          { title: '阈值', field: 'threshold' },
          { title: '静默期(分钟)', field: 'silence' },
        ]
      },
    ]
  },
  {
    title: '限流配置', field: 'rateLimit', children: [
      { title: 'QPS上限', field: 'qps' },
      { title: '突发容量', field: 'burst' },
      { title: '限流策略', field: 'strategy' },
      {
        title: '白名单', field: 'whitelist', children: [
          { title: 'IP列表', field: 'ips' },
          { title: '用户ID列表', field: 'userIds' },
        ]
      },
    ]
  },
]

export default function Detail() {
  const query = useTabQuery()
  const chatId = query.chatId

  return (
    <div style={{ height: '100%' }}>
      ChangeDetail  <ChangeDetail
        requestPath={`/config/${chatId}`}
        columns={columns}
      />
    </div>
  )
}
