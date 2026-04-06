import { useState, useEffect, useRef, useCallback } from 'react'
import { Card, Button, Drawer, Radio } from 'antd'
import { RobotOutlined } from '@ant-design/icons'
import CrudTable from '@/components/template/crudTable'
import type { CrudTableRef } from '@/components/template/crudTable'
import { StreamChatPanel } from '@/components/template/xChat'
import { ChartPanel } from './components/ChartPanel'
import { useAiQueryStore } from '@/store/useAiQueryStore'
import type { Form as FormTypes } from '@/types'
import { definePageMeta } from '@/hooks'
import { getTableConfig } from '@/api/aiChat'

// 定义页面元数据
definePageMeta({
  path: '/aiDynamic/dynamicTable',
  title: '动态表格',
  parent: '/aiDynamic',
  i18n: {
    zh: { title: '动态表格' },
    en: { title: 'Dynamic Table' },
  },
})

export interface DynamicTablePageProps {
    /** 表名 */
    tableName: string
    /** 页面标题 */
    title?: string
    /** Qwen API Key */
    apiKey?: string
}

export default function DynamicTablePage({ tableName, title, apiKey }: DynamicTablePageProps) {
    const [drawerOpen, setDrawerOpen] = useState(false)
    const { conditions: aiConditions, orders: aiOrders } = useAiQueryStore()
    
    // 视图模式状态
    const [viewMode, setViewMode] = useState<'table' | 'chart'>('table')
    
    // 表格数据状态（用于图表展示）
    const [tableData, setTableData] = useState<any[]>([])

    // 动态配置状态
    const [searchColumns, setSearchColumns] = useState<FormTypes.BaseFormItemConfig[]>([])
    const [tableColumns, setTableColumns] = useState<{title: string; dataIndex: string; dataType?: string; queryType?: string; width?: number; [key: string]: any}[]>([])
    
    const tableRef = useRef<CrudTableRef>(null)

    // 默认使用环境变量的 API key
    const effectiveApiKey = apiKey || import.meta.env.VITE_NEW_API_KEY

    // 加载表配置
    useEffect(() => {
        getTableConfig(tableName)
            .then((config: any) => {
                setSearchColumns(config.searchColumns || [])
                setTableColumns(config.tableColumns || [])
            })
            .catch((err: any) => {
                console.error('加载表配置失败:', err)
            })
    }, [tableName])

    // AI 条件变化时刷新表格
    useEffect(() => {
        if (aiConditions.length > 0 && tableRef.current) {
            tableRef.current.search()
        }
    }, [aiConditions])

    // 切换到图表视图时获取当前表格数据
    const handleViewModeChange = (mode: 'table' | 'chart') => {
        if (mode === 'chart' && tableRef.current) {
            // 从 CrudTable ref 获取当前数据
            setTableData(tableRef.current.datasource || [])
        }
        setViewMode(mode)
    }

    const handleAiQueryChange = (_conditions: any[], _orders: any[]) => {
        setDrawerOpen(false)
        // 触发表格刷新（不刷新页面）
        tableRef.current?.search()
    }

    // 处理 AI 配置变化
    const handleConfigChange = useCallback((config: any) => {
        if (config.searchColumns) {
            setSearchColumns(config.searchColumns)
        }
        if (config.tableColumns) {
            setTableColumns(config.tableColumns)
        }
    }, [])

    // 构建查询参数
    const buildQueryParams = useCallback((searchData: Record<string, any>) => {
        const conditions: any[] = []
        
        // AI 条件
        aiConditions.forEach(c => {
            conditions.push({ field: c.field, operator: c.operator, value: c.value })
        })
        
        // 手动搜索条件
        Object.entries(searchData).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                if (Array.isArray(value) && value.length === 2) {
                    // 日期范围
                    conditions.push({ field: key, operator: 'between', value })
                } else {
                    conditions.push({ field: key, operator: 'like', value })
                }
            }
        })
        
        return { tableName, conditions, orders: aiOrders }
    }, [aiConditions, aiOrders, tableName])

    // 渲染配置
    const renderConfig = () => {
        return tableColumns.map((col: any) => ({
            ...col,
            dataType: col.dataType === 'dateTime' ? 'dateTime' : col.dataType
        }))
    }

    return (
        <div style={{ padding: 0 }}>
            <Card 
                title={title || tableName}
                extra={
                    <div style={{ display: 'flex', gap: 8 }}>
                        <Radio.Group value={viewMode} onChange={e => handleViewModeChange(e.target.value)}>
                            <Radio.Button value="table">表格</Radio.Button>
                            <Radio.Button value="chart">图表</Radio.Button>
                        </Radio.Group>
                        <Button 
                            icon={<RobotOutlined />}
                            type="primary"
                            onClick={() => setDrawerOpen(true)}
                        >
                            AI 助手
                        </Button>
                    </div>
                }
            >
                {viewMode === 'table' ? (
                    <CrudTable
                        ref={tableRef}
                        title={title || tableName}
                        requestPath="/dynamic/query"
                        searchColumns={searchColumns}
                        tableColumns={renderConfig()}
                        extraButtonColumns={[]}
                        processSearchData={buildQueryParams}
                    />
                ) : (
                    <ChartPanel data={tableData} columns={tableColumns} />
                )}
            </Card>

            {/* AI 聊天抽屉 */}
            <Drawer
                title="🤖 AI 智能查询"
                placement="right"
                width={400}
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
            >
                <StreamChatPanel
                    tableName={tableName}
                    apiKey={effectiveApiKey}
                    model={import.meta.env.VITE_NEW_API_MODEL || 'MiniMax-M2.7-highspeed'}
                    onQueryChange={handleAiQueryChange}
                    onConfigChange={handleConfigChange}
                />
            </Drawer>
        </div>
    )
}
