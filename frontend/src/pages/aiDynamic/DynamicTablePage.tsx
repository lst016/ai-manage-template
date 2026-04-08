import { useState, useEffect, useCallback, useRef } from 'react'
import { Card, Button, Drawer, Tabs, Space, Collapse, Form, Input, Select, DatePicker, Row, Col } from 'antd'
import { RobotOutlined, FilterOutlined, SearchOutlined } from '@ant-design/icons'
import CrudTable from '@/components/template/crudTable'
import { XChatPanel, StreamChatPanel } from '@/components/template/xChat'
import BatchToolbar from '@/components/common/BatchToolbar'
import AdvancedFilterBuilder from '@/components/common/AdvancedFilterBuilder'
import FeedbackButton from '@/components/common/FeedbackButton'
import { getTableConfig, queryData, type QueryRequest, type SearchCondition, type OrderCondition } from '@/api/aiChat'
import type { TableColumn } from '@/types'
import type { Form as FormTypes } from '@/types'
import { useResponsive } from '@/hooks/useResponsive'
import './DynamicTablePage.scss'

const { RangePicker } = DatePicker

export interface DynamicTablePageProps {
    /** 表名 */
    tableName: string
    /** 页面标题 */
    title?: string
    /** Qwen API Key */
    apiKey?: string
}

export default function DynamicTablePage({ tableName, title, apiKey }: DynamicTablePageProps) {
    const { isMobile } = useResponsive()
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
    // 移动端搜索抽屉
    const [mobileSearchVisible, setMobileSearchVisible] = useState(false)
    const tableRef = useRef<any>(null)
    const [searchForm] = Form.useForm()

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

    // 移动端搜索表单提交
    const handleMobileSearch = useCallback((values: Record<string, any>) => {
        // 将表单数据转换为搜索条件
        Object.entries(values).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                if (Array.isArray(value) && value.length === 2) {
                    // 日期范围
                    setConditions(prev => [...prev, { field: key, operator: 'between', value }])
                } else {
                    setConditions(prev => [...prev, { field: key, operator: 'like', value }])
                }
            }
        })
        
        // 触发表格刷新
        if (tableRef.current) {
            tableRef.current.search()
        }
        
        // 关闭抽屉
        setMobileSearchVisible(false)
    }, [])

    // 移动端搜索重置
    const handleMobileSearchReset = useCallback(() => {
        searchForm.resetFields()
        setConditions([])
        setAdvancedConditions([])
        
        // 触发表格刷新
        if (tableRef.current) {
            tableRef.current.search()
        }
        
        // 关闭抽屉
        setMobileSearchVisible(false)
    }, [searchForm])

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

    // 渲染移动端搜索表单
    const renderMobileSearchForm = () => {
        return searchColumns.map(config => {
            const commonProps = {
                placeholder: config.attrs?.placeholder || `请输入${config.title}`,
            }

            switch (config.type) {
                case 'input':
                case 'text':
                    return (
                        <Form.Item key={config.field} name={config.field} label={config.title}>
                            <Input {...commonProps} />
                        </Form.Item>
                    )
                case 'number':
                    return (
                        <Form.Item key={config.field} name={config.field} label={config.title}>
                            <Input type="number" {...commonProps} />
                        </Form.Item>
                    )
                case 'date':
                    return (
                        <Form.Item key={config.field} name={config.field} label={config.title}>
                            <DatePicker style={{ width: '100%' }} {...commonProps} />
                        </Form.Item>
                    )
                case 'dateTime':
                    return (
                        <Form.Item key={config.field} name={config.field} label={config.title}>
                            <DatePicker showTime style={{ width: '100%' }} {...commonProps} />
                        </Form.Item>
                    )
                case 'dateRange':
                    return (
                        <Form.Item key={config.field} name={config.field} label={config.title}>
                            <RangePicker style={{ width: '100%' }} {...commonProps} />
                        </Form.Item>
                    )
                case 'select':
                    return (
                        <Form.Item key={config.field} name={config.field} label={config.title}>
                            <Select {...commonProps}>
                                {config.attrs?.options?.map((opt: any) => (
                                    <Select.Option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </Select.Option>
                                ))}
                            </Select>
                        </Form.Item>
                    )
                default:
                    return (
                        <Form.Item key={config.field} name={config.field} label={config.title}>
                            <Input {...commonProps} />
                        </Form.Item>
                    )
            }
        })
    }

    // 移动端工具栏按钮
    const renderMobileExtra = () => (
        <Space>
            <Button
                size="small"
                icon={<SearchOutlined />}
                onClick={() => setMobileSearchVisible(true)}
            >
                搜索
            </Button>
            <Button 
                size="small"
                icon={<RobotOutlined />}
                type="primary"
                onClick={() => setChatVisible(true)}
            >
                AI
            </Button>
        </Space>
    )

    return (
        <div className="dynamic-table-page">
            <Card 
                title={title || tableName}
                extra={isMobile ? renderMobileExtra() : (
                    <Button 
                        icon={<RobotOutlined />}
                        type="primary"
                        onClick={() => setChatVisible(true)}
                    >
                        AI 助手
                    </Button>
                )}
                loading={false}
            >
                {loading ? (
                    <TableSkeleton rows={8} columns={tableColumns.length || 5} showCheckbox showAction />
                ) : (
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
                )}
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

            {/* 移动端搜索抽屉 */}
            <Drawer
                title="搜索"
                placement="bottom"
                height="70%"
                open={mobileSearchVisible}
                onClose={() => setMobileSearchVisible(false)}
                className="mobile-search-drawer"
                styles={{
                    body: { padding: 16 }
                }}
                extra={
                    <Space>
                        <Button onClick={handleMobileSearchReset}>重置</Button>
                        <Button type="primary" onClick={() => searchForm.submit()}>搜索</Button>
                    </Space>
                }
            >
                <Form
                    form={searchForm}
                    layout="vertical"
                    onFinish={handleMobileSearch}
                >
                    {renderMobileSearchForm()}
                </Form>
            </Drawer>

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
                placement={isMobile ? 'bottom' : 'right'}
                width={isMobile ? '100%' : 400}
                height={isMobile ? '80%' : undefined}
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
