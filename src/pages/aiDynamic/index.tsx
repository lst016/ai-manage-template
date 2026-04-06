import { useState, useEffect, useRef } from 'react'
import { Drawer, message } from 'antd'
import { RobotOutlined } from '@ant-design/icons'
import CrudTable from '@/components/template/crudTable'
import { StreamChatPanel } from '@/components/template/xChat'
import { useAiQueryStore } from '@/store/useAiQueryStore'
import type { Form as FormTypes } from '@/types'
import { definePageMeta } from '@/hooks'
import { getTableConfig } from '@/api/aiChat'
import { useTranslation } from 'react-i18next'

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

export default function AiDynamicTablePage() {
  const { t } = useTranslation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { conditions: aiConditions, orders: aiOrders } = useAiQueryStore()

  // 动态配置状态
  const [searchColumns, setSearchColumns] = useState<FormTypes.BaseFormItemConfig[]>([])
  const [tableColumns, setTableColumns] = useState<{title: string; dataIndex: string; dataType?: string; width?: number; [key: string]: any}[]>([])
  
  const tableRef = useRef<any>(null)

  // 加载表配置
  useEffect(() => {
    getTableConfig('sys_user')
      .then((config: any) => {
        setSearchColumns(config.searchColumns || [])
        setTableColumns(config.tableColumns || [])
      })
      .catch((err: any) => {
        console.error('加载表配置失败:', err)
        message.error('加载表配置失败')
      })
  }, [])

  // AI 条件变化时刷新表格
  useEffect(() => {
    if (aiConditions.length > 0 && tableRef.current) {
      tableRef.current.search()
    }
  }, [aiConditions])

  const handleAiQueryChange = (_conditions: any[], _orders: any[]) => {
    setDrawerOpen(false)
    // 触发表格刷新（不刷新页面）
    tableRef.current?.search()
  }

  return (
    <div style={{ padding: 0 }}>
      <CrudTable
        ref={tableRef}
        title={t('page.aiDynamic.title')}
        requestPath="/dynamic/query"
        searchColumns={searchColumns}
        tableColumns={tableColumns}
        extraButtonColumns={[
          {
            title: t('page.aiDynamic.aiAssistant'),
            attrs: { type: 'primary' as const, icon: <RobotOutlined /> },
            onClick: () => setDrawerOpen(true),
          },
        ]}
        processSearchData={(data) => {
          const conditions: any[] = []
          // AI 条件
          aiConditions.forEach(c => {
            conditions.push({ field: c.field, operator: c.operator, value: c.value })
          })
          // 手动搜索条件
          Object.entries(data).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
              conditions.push({ field: key, operator: 'like', value })
            }
          })
          return { tableName: 'sys_user', conditions, orders: aiOrders }
        }}
      />

      {/* AI 聊天抽屉 */}
      <Drawer
        title={t('page.aiDynamic.aiChatTitle')}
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
