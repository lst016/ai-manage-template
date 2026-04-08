import { useState, useEffect, useCallback, useRef } from 'react'
import { Card, Button, Drawer, Tabs, Space, Collapse } from 'antd'
import { RobotOutlined, FilterOutlined } from '@ant-design/icons'
import CrudTable from '@/components/template/crudTable'
import { XChatPanel, StreamChatPanel } from '@/components/template/xChat'
import BatchToolbar from '@/components/common/BatchToolbar'
import AdvancedFilterBuilder from '@/components/common/AdvancedFilterBuilder'
import FeedbackButton from '@/components/common/FeedbackButton'
import { getTableConfig, queryData, type QueryRequest, type SearchCondition, type OrderCondition } from '@/api/aiChat'
import type { TableColumn } from '@/types'
import type { Form as FormTypes } from '@/types'
import './DynamicTablePage.scss'

export interface DynamicTablePageProps {
    /** 表名 */
    tableName: string
    /** 页面标题 */
    title?: string
    /** Qwen API Key */
    apiKey?: string
}

export default function DynamicTablePage({ tableName, title, apiKey }: DynamicTablePageProps) {
    const [searchColumns, setSearchColumns] = useState<FormTypes.BaseFormItemConfig[]>([])
    const [tableColumns, setTableColumns] = useState<TableColumn[]>([])
    const [conditions, setConditions] = useState<SearchCondition[]>([])
    const [orders, setOrders] = useState<OrderCondition[]>([])
    const [loading, setLoading] = useState(true)
    const [chatVisible, setChatVisible] = useState(false)
    const [chatTab, setChatTab] = useState<'basic' | 'stream'>('stream')
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
    const [filterVisible, setFilterVisible] = useState(false)
    const [advancedConditions, setAdvancedConditions] = useState<SearchCondition[]>([])
    const [lastQueryResult, setLastQueryResult] = useState(false)
    const [lastQueryText, setLastQueryText] = useState<string>()
    const [lastGeneratedSql, setLastGeneratedSql] = useState<string>()
    const [lastExecutionTime, setLastExecutionTime] = useState<number>()
    const [lastResultCount, setLastResultCount] = useState<number>()
    const tableRef = useRef<any>(null)

    // 默认使用环境变量的 API key
    const effectiveApiKey = apiKey || import.meta.env.VITE_NEW_API_KEY

    // 加载表配置
    useEffect(() => {
        setLoading(true)
        getTableConfig(tableName)
            .then(res => {
                const config = res.data
                setSearchColumns(config.searchColumns || [])
                setTableColumns(config.tableColumns || [])
            })
            .catch(err => {
                console.error('加载表配置失败:', err)
            })
            .finally(() => {
                setLoading(false)
            })
    }, [tableName])

    // 处理 AI 查询条件变化
    const handleQueryChange = useCallback((newConditions: SearchCondition[], newOrders: OrderCondition[], queryInfo?: { queryText?: string; generatedSql?: string; executionTimeMs?: number; resultCount?: number }) => {
        setConditions(newConditions)
        setOrders(newOrders)

        // 记录查询信息用于反馈
        if (queryInfo) {
            setLastQueryText(queryInfo.queryText)
            setLastGeneratedSql(queryInfo.generatedSql)
            setLastExecutionTime(queryInfo.executionTimeMs)
            setLastResultCount(queryInfo.resultCount)
            setLastQueryResult(true)
        }

        // 触发表格刷新
        if (tableRef.current) {
            tableRef.current.search()
        }
    }, [])

    // 处理 AI 配置变化
    const handleConfigChange = useCallback((config: any) => {
        if (config.searchColumns) {
            setSearchColumns(config.searchColumns)
        }
        if (config.tableColumns) {
            setTableColumns(config.tableColumns)
        }
    }, [])

    // 处理高级筛选应用
    const handleAdvancedFilterApply = useCallback((filters: any[]) => {
        const newConditions = filters.map(f => ({
            field: f.field,
            operator: f.operator,
            value: f.value
        }))
        setAdvancedConditions(newConditions)
        setConditions(newConditions)
        
        // 触发表格刷新
        if (tableRef.current) {
            tableRef.current.search()
        }
    }, [])

    // 处理高级筛选重置
    const handleAdvancedFilterReset = useCallback(() => {
        setAdvancedConditions([])
        setConditions([])
        
        // 触发表格刷新
        if (tableRef.current) {
            tableRef.current.search()
        }
    }, [])

    // 处理刷新
    const handleRefresh = useCallback(() => {
        if (tableRef.current) {
            tableRef.current.search()
        }
    }, [])

    // 构建查询参数
    const buildQueryParams = useCallback((searchData: Record<string, any>) => {
        const queryConditions = [...conditions]
        
        // 将搜索表单数据转为条件
        Object.entries(searchData).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                if (Array.isArray(value) && value.length === 2) {
                    // 日期范围
                    queryConditions.push({
                        field: key,
                        operator: 'between',
                        value
                    })
                } else {
                    queryConditions.push({
                        field: key,
                        operator: 'like',
                        value
                    })
                }
            }
        })

        return {
            tableName,
            conditions: queryConditions,
            orders
        } as QueryRequest
    }, [conditions, orders, tableName])

    // 渲染配置
    const renderConfig = () => {
        return tableColumns.map((col: any) => ({
            ...col,
            dataType: col.dataType === 'dateTime' ? 'dateTime' : col.dataType
        }))
    }

    return (
        <div className="dynamic-table-page">
            <Card 
                title={title || tableName}
                extra={
                    <Button 
                        icon={<RobotOutlined />}
                        type="primary"
                        onClick={() => setChatVisible(true)}
                    >
                        AI 助手
                    </Button>
                }
                loading={loading}
            >
                <CrudTable
                    ref={tableRef}
                    searchColumns={searchColumns}
                    tableColumns={renderConfig()}
                    requestPath={`/dynamic/query`}
                    initQuery={true}
                    processSearchData={buildQueryParams}
                    enableBatchOperation={true}
                    onSelectionChange={setSelectedRowKeys}
                />
            </Card>

            {/* AI 反馈按钮 - 显示在最近一次 AI 查询后 */}
            {lastQueryResult && (
                <Card size="small" style={{ marginTop: 16 }}>
                    <FeedbackButton
                        queryText={lastQueryText}
                        generatedSql={lastGeneratedSql}
                        tableName={tableName}
                        executionTimeMs={lastExecutionTime}
                        resultCount={lastResultCount}
                        onFeedbackSent={() => setLastQueryResult(false)}
                    />
                </Card>
            )}

            {/* 批量操作工具栏 - 当有选中记录时显示 */}
            {selectedRowKeys.length > 0 && (
                <Card size="small" style={{ marginTop: 16 }}>
                    <BatchToolbar
                        selectedRowKeys={selectedRowKeys}
                        tableName={tableName}
                        onRefresh={handleRefresh}
                    />
                </Card>
            )}

            {/* 高级筛选器 - 可折叠 */}
            <Collapse 
                ghost 
                style={{ marginTop: 16 }}
                items={[{
                    key: 'advanced-filter',
                    label: (
                        <Space>
                            <FilterOutlined />
                            <span>高级筛选</span>
                            {advancedConditions.length > 0 && (
                                <span style={{ color: '#1890ff' }}>({advancedConditions.length} 个条件)</span>
                            )}
                        </Space>
                    ),
                    children: (
                        <AdvancedFilterBuilder
                            columns={tableColumns.map(c => ({ key: c.dataIndex, title: c.title, dataIndex: c.dataIndex }))}
                            onApply={handleAdvancedFilterApply}
                            onReset={handleAdvancedFilterReset}
                        />
                    )
                }]}
            />

            {/* AI 聊天抽屉 */}
            <Drawer
                title={
                    <Tabs
                        activeKey={chatTab}
                        onChange={(key) => setChatTab(key as 'basic' | 'stream')}
                        items={[
                            { key: 'stream', label: '💬 流式对话' },
                            { key: 'basic', label: '📝 基础模式' },
                        ]}
                        style={{ marginBottom: 0 }}
                    />
                }
                placement="right"
                width={400}
                open={chatVisible}
                onClose={() => setChatVisible(false)}
                className="ai-chat-drawer"
                destroyOnClose
            >
                {chatTab === 'basic' ? (
                    <XChatPanel
                        tableName={tableName}
                        onQueryChange={handleQueryChange}
                        onConfigChange={handleConfigChange}
                    />
                ) : (
                    <StreamChatPanel
                        tableName={tableName}
                        apiKey={effectiveApiKey}
                        model={import.meta.env.VITE_NEW_API_MODEL || 'MiniMax-M2.7-highspeed'}
                        onQueryChange={handleQueryChange}
                        onConfigChange={handleConfigChange}
                    />
                )}
            </Drawer>
        </div>
    )
}
