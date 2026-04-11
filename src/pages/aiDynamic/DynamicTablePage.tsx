import { useState, useEffect, useRef, useCallback } from 'react'
import { Card, Button, Drawer, Radio, FloatButton, Space } from 'antd'
import { RobotOutlined, SearchOutlined } from '@ant-design/icons'
import CrudTable from '@/components/template/crudTable'
import type { CrudTableRef } from '@/components/template/crudTable'
import { StreamChatPanel } from '@/components/template/xChat'
import { ChartPanel } from './components/ChartPanel'
import { useAiQueryStore } from '@/store/useAiQueryStore'
import type { Form as FormTypes } from '@/types'
import { definePageMeta, useResponsive } from '@/hooks'
import { getTableConfig } from '@/api/aiChat'
import { useTablePermission } from '@/hooks/useTablePermission'
import SearchForm from '@/components/common/searchForm'
import type { SearchFormRef } from '@/components/common/searchForm'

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
    const [searchDrawerOpen, setSearchDrawerOpen] = useState(false)
    const { conditions: aiConditions, orders: aiOrders } = useAiQueryStore()

    // 响应式
    const { isMobile, isTablet } = useResponsive()

    // 视图模式状态
    const [viewMode, setViewMode] = useState<'table' | 'chart'>('table')

    // 表格数据状态（用于图表展示）
    const [tableData, setTableData] = useState<any[]>([])

    // 动态配置状态
    const [searchColumns, setSearchColumns] = useState<FormTypes.BaseFormItemConfig[]>([])
    const [tableColumns, setTableColumns] = useState<{title: string; dataIndex: string; dataType?: string; queryType?: string; width?: number; [key: string]: any}[]>([])

    // V2.1 权限控制
    const { permission, filterColumns } = useTablePermission(tableName)

    const tableRef = useRef<CrudTableRef>(null)

    // 默认使用环境变量的 API key
    const effectiveApiKey = apiKey || import.meta.env.VITE_NEW_API_KEY

    // 移动端搜索表单内部状态
    const [mobileSearchData, setMobileSearchData] = useState<Record<string, unknown>>({})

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
            setTableData(tableRef.current.datasource || [])
        }
        setViewMode(mode)
    }

    const handleAiQueryChange = (_conditions: any[], _orders: any[]) => {
        setDrawerOpen(false)
        tableRef.current?.search()
    }

    const handleConfigChange = (_config: any) => {
        // Config changed - can trigger re-render or validation here
    }

    // 移动端搜索表单提交
    const handleMobileSearch = useCallback((searchData: Record<string, unknown>) => {
        setMobileSearchData(searchData)
        setSearchDrawerOpen(false)
        // 通过改变 injectValues 触发 CrudTable 重新查询
        // 由于 CrudTable 不直接暴露 injectValues setter，我们用 reset + 延迟搜索
        tableRef.current?.searchFormRef?.current?.formRef?.current?.updateFormValue(searchData as any)
        setTimeout(() => tableRef.current?.search(), 100)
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
                    conditions.push({ field: key, operator: 'between', value })
                } else {
                    conditions.push({ field: key, operator: 'like', value })
                }
            }
        })

        return { tableName, conditions, orders: aiOrders }
    }, [aiConditions, aiOrders, tableName])

    // 渲染配置 - 根据权限过滤字段
    const renderConfig = () => {
        const columns = tableColumns.map((col: any) => ({
            ...col,
            dataType: col.dataType === 'dateTime' ? 'dateTime' : col.dataType
        }))

        // 根据权限过滤字段 (V2.1)
        if (permission?.fields) {
            return filterColumns(columns)
        }

        return columns
    }

    // 移动端 AI 助手按钮
    const MobileAIButton = isMobile ? (
        <FloatButton
            icon={<RobotOutlined />}
            type="primary"
            onClick={() => setDrawerOpen(true)}
            style={{ insetInlineEnd: 24 }}
            tooltip="AI 助手"
        />
    ) : null

    return (
        <div style={{ padding: 0, position: 'relative' }}>
            <Card
                title={title || tableName}
                extra={
                    <Space.Compact style={{ flexWrap: 'wrap', gap: 4 }}>
                        <Radio.Group
                            value={viewMode}
                            onChange={e => handleViewModeChange(e.target.value)}
                            size={isMobile ? 'small' : 'middle'}
                        >
                            <Radio.Button value="table">表格</Radio.Button>
                            <Radio.Button value="chart">图表</Radio.Button>
                        </Radio.Group>
                        {!isMobile && (
                            <Button
                                icon={<RobotOutlined />}
                                type="primary"
                                onClick={() => setDrawerOpen(true)}
                            >
                                AI 助手
                            </Button>
                        )}
                        {isMobile && (
                            <Button
                                icon={<SearchOutlined />}
                                onClick={() => setSearchDrawerOpen(true)}
                            >
                                搜索
                            </Button>
                        )}
                    </Space.Compact>
                }
                styles={{ body: { padding: isMobile ? 8 : 12 } }}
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
                        initQuery={true}
                    />
                ) : (
                    <ChartPanel data={tableData} columns={tableColumns} />
                )}
            </Card>

            {/* AI 聊天抽屉 */}
            <Drawer
                title="🤖 AI 智能查询"
                placement={isMobile ? 'bottom' : 'right'}
                height={isMobile ? '85vh' : undefined}
                width={isMobile ? undefined : (isTablet ? 360 : 400)}
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                styles={{ body: { padding: isMobile ? 0 : undefined, display: 'flex', flexDirection: 'column' } }}
                style={isMobile ? { height: '85vh' } : undefined}
            >
                <div style={{ flex: 1, overflow: 'auto' }}>
                    {(function() {
                        // @ts-expect-error - extra props apiKey, model, onConfigChange used in this page
                        return <StreamChatPanel tableName={tableName} apiKey={effectiveApiKey} model={import.meta.env.VITE_NEW_API_MODEL || 'MiniMax-M2.7-highspeed'} onQueryChange={handleAiQueryChange} onConfigChange={handleConfigChange} />
                    })()}
                </div>
            </Drawer>

            {/* 移动端搜索抽屉 */}
            {isMobile && (
                <MobileSearchDrawer
                    open={searchDrawerOpen}
                    searchColumns={searchColumns}
                    initialValues={mobileSearchData}
                    onOpenChange={setSearchDrawerOpen}
                    onSearch={handleMobileSearch}
                    tableColumns={renderConfig()}
                    buildQueryParams={buildQueryParams}
                />
            )}

            {MobileAIButton}
        </div>
    )
}

// ============ 移动端搜索抽屉组件 ============
interface MobileSearchDrawerProps {
    open: boolean
    searchColumns: FormTypes.BaseFormItemConfig[]
    initialValues: Record<string, unknown>
    onOpenChange: (open: boolean) => void
    onSearch: (data: Record<string, unknown>) => void
    tableColumns?: {title: string; dataIndex: string; dataType?: string; [key: string]: any}[]
    buildQueryParams?: (searchData: Record<string, any>) => { tableName: string; conditions: any[]; orders: any[] }
}

function MobileSearchDrawer({
    open,
    searchColumns,
    initialValues,
    onOpenChange,
    onSearch,
}: MobileSearchDrawerProps) {
    const searchFormRef = useRef<SearchFormRef | null>(null)

    const handleSearch = async () => {
        const data = searchFormRef.current?.searchData ?? {}
        onSearch(data)
    }

    const handleReset = () => {
        searchFormRef.current?.resetForm()
    }

    return (
        <Drawer
            title="搜索"
            placement="bottom"
            height="70vh"
            open={open}
            onClose={() => onOpenChange(false)}
            destroyOnClose
            extra={
                <Space>
                    <Button size="small" onClick={handleReset}>重置</Button>
                    <Button type="primary" size="small" onClick={handleSearch}>搜索</Button>
                </Space>
            }
        >
            <SearchForm
                ref={searchFormRef}
                columns={searchColumns}
                defaultValues={initialValues}
                search={handleSearch}
                reset={handleReset}
            />
        </Drawer>
    )
}
