import { useState } from 'react'
import { Card, Button, Drawer, message } from 'antd'
import { RobotOutlined } from '@ant-design/icons'
import CrudTable from '@/components/template/crudTable'
import { StreamChatPanel } from '@/components/template/xChat'
import { getTableConfig, naturalQuery, type SearchCondition, type OrderCondition } from '@/api/aiChat'
import type { Form as FormTypes } from '@/types'
import type { Table } from '@/types'
import { definePageMeta } from '@/hooks'

// 定义页面元数据
definePageMeta({
  path: '/aiDynamic',
  title: 'AI动态表格',
  parent: '/system',
  i18n: {
    zh: { title: 'AI动态表格' },
    en: { title: 'AI Dynamic Table' },
  },
})

// 搜索列配置
const getSearchColumns = (): FormTypes.BaseFormItemConfig[] => {
  return [
    { title: '用户名', field: 'username', type: 'input', attrs: { placeholder: '请输入用户名' } },
    { title: '邮箱', field: 'email', type: 'input', attrs: { placeholder: '请输入邮箱' } },
    { title: '手机号', field: 'phone', type: 'input', attrs: { placeholder: '请输入手机号' } },
  ]
}

// 表格列配置
const getTableColumns = (): Table.Column<any>[] => {
  return [
    { title: 'ID', dataIndex: 'id', dataType: 'number', width: 80 },
    { title: '用户名', dataIndex: 'username', dataType: 'input' },
    { title: '邮箱', dataIndex: 'email', dataType: 'input' },
    { title: '手机号', dataIndex: 'phone', dataType: 'input' },
    { title: '昵称', dataIndex: 'nickname', dataType: 'input' },
    { title: '状态', dataIndex: 'status', dataType: 'select', render: (val: number) => val === 1 ? '启用' : '禁用' },
    { title: '创建时间', dataIndex: 'create_time', dataType: 'dateTime' },
  ]
}

export default function AiDynamicTablePage() {
  const [drawerOpen, setDrawerOpen] = useState(false)

  // AI 查询条件
  let aiConditions: SearchCondition[] = []
  let aiOrders: OrderCondition[] = []

  // AI 触发查询条件变化
  const handleAiQueryChange = (conditions: SearchCondition[], orders: OrderCondition[]) => {
    aiConditions = conditions
    aiOrders = orders
    message.success('AI 已更新查询条件，表格将自动刷新')
    // 刷新表格 - 通过改变 key 强制重新渲染
    window.location.reload()
  }

  return (
    <div style={{ padding: 0 }}>
      <CrudTable
        title="AI动态表格"
        requestPath="/dynamic/query"
        searchColumns={getSearchColumns()}
        tableColumns={getTableColumns()}
        extraButtonColumns={[
          {
            key: 'ai-query',
            title: 'AI助手',
            icon: <RobotOutlined />,
            type: 'primary',
            onClick: () => setDrawerOpen(true),
          },
        ]}
        processSearchData={(data) => {
          // 合并 AI 条件和手动搜索条件
          const conditions: any[] = []

          // 添加 AI 条件
          aiConditions.forEach(c => {
            conditions.push({
              field: c.field,
              operator: c.operator,
              value: c.value,
            })
          })

          // 添加手动搜索条件
          Object.entries(data).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
              conditions.push({
                field: key,
                operator: 'like',
                value: value,
              })
            }
          })

          return {
            tableName: 'sys_user',
            conditions,
            orders: aiOrders,
          }
        }}
      />

      {/* AI 聊天抽屉 */}
      <Drawer
        title="🤖 AI 智能查询"
        placement="right"
        width={400}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <StreamChatPanel
          tableName="sys_user"
          onQueryChange={handleAiQueryChange}
        />
      </Drawer>
    </div>
  )
}
