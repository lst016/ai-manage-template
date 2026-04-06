import { useRef, useState, useCallback, useEffect, useImperativeHandle, useMemo } from 'react'
import { flushSync } from 'react-dom'
import { CloseOutlined, DownloadOutlined, FilterOutlined, DownOutlined, UpOutlined } from '@ant-design/icons'
import SearchForm from '@/components/common/searchForm'
import type { SearchFormRef } from '@/components/common/searchForm'
import ButtonLine from '@/components/common/buttonLine'
import type { ButtonLineRef } from '@/components/common/buttonLine'
import BaseTable from '@/components/base/Table'
import type { BaseTableRef } from '@/components/base/Table'
import type { TableProps } from 'antd'
import type { Form as FormTypes } from '@/types'
import { useElementSize } from '@/hooks/useElementSize'
import { useTranslation } from '@/hooks/useTranslation'
import { useResponsive } from '@/hooks/useResponsive'
import { DEFAULT_BUTTON_FACTORIES } from '@/utils/tableUtils'
import type { ButtonColumnFactory, TableButtonContext } from '@/utils/tableUtils'
import { useTableColumnStore } from '@/store/useTableColumnStore'
import { Button, Space, Input, message, Card, Pagination } from 'antd'
import * as XLSX from 'xlsx'
import './index.scss'

export interface BatchAction<T = object> {
  label: string
  key: string
  onClick: (selectedRows: T[], selectedKeys: string[]) => void
}

export interface CrudTableProps<T = object> {
  ref?: React.Ref<CrudTableRef<T>>
  searchColumns?: FormTypes.BaseFormItemConfig[] | ((data: { searchFormData: Record<string, unknown> }) => FormTypes.BaseFormItemConfig[])
  tableColumns: Table.Column<T>[] | ((searchForm: object) => Table.Column<T>[]) | ((ctx: TableButtonContext) => Table.Column<T>[])
  buttonColumns?: ButtonColumnFactory[]
  extraButtonColumns?: ButtonColumnFactory[]
  initQuery?: boolean
  title?: string
  extraHeight?: number
  tableAttrs?: object
  reset?: () => void
  requestPath?: string
  selectable?: boolean
  rowKey?: string | ((row: T) => string)
  processSearchData?: (param: object) => object
  extraButtons?: React.ReactNode
  injectValues?: Record<string, unknown>
  modelConfigs?: FormTypes.BaseFormItemConfig[],
  showSettingIcon?: boolean
  // M2.5 新增属性
  enableFilter?: boolean      // 启用列筛选（默认 false）
  enableSelect?: boolean      // 启用行选择（默认 false）
  enableExport?: boolean      // 启用导出 Excel（默认 false）
  selectedRowKeys?: string[]  // 控制选择的行 keys
  onSelectionChange?: (keys: string[], rows: T[]) => void  // 选择变化回调
  batchActions?: BatchAction[]  // 批量操作按钮
  exportFileName?: string     // 导出文件名（默认 export.xlsx）
}

export interface CrudTableRef<T = object> {
  search: () => Promise<void>
  clearSelectedItems: () => void
  selectedItems: T[]
  selectedRowKeys: string[]
  searchFormRef: React.RefObject<SearchFormRef | null>
  paginationData: Table.Pagination
  datasource: T[]
  getSelectedRows: () => T[]
}

import { TableSettingIcon, getTableColumnKey } from './TableSettingIcon'
export type { SettingTabKey } from './TableSettingIcon'

function CrudTable<T extends object = object>(props: CrudTableProps<T>) {
  const {
    ref,
    searchColumns = [],
    tableColumns,
    buttonColumns: buttonColumnsProp,
    extraButtonColumns: extraButtonFactories = [],
    initQuery = false,
    extraHeight = 0,
    tableAttrs = {},
    reset,
    requestPath = '',
    selectable = false,
    rowKey,
    processSearchData,
    extraButtons,
    injectValues,
    modelConfigs = [],
    title: pageTitle,
    showSettingIcon = true,
    // M2.5 新增
    enableFilter = false,
    enableSelect = false,
    enableExport = false,
    selectedRowKeys: controlledSelectedRowKeys,
    onSelectionChange,
    batchActions = [],
    exportFileName = 'export.xlsx'
  } = props

  const buttonFactories = buttonColumnsProp ?? DEFAULT_BUTTON_FACTORIES

  // 内部选择状态
  const [internalSelectedKeys, setInternalSelectedKeys] = useState<string[]>([])
  
  // 使用受控或内部选择状态
  const selectedRowKeys = controlledSelectedRowKeys ?? internalSelectedKeys
  const setSelectedRowKeys = onSelectionChange 
    ? (keys: string[]) => onSelectionChange(keys, [])
    : setInternalSelectedKeys

  const searchFormRef = useRef<SearchFormRef | null>(null)
  const tableRef = useRef<BaseTableRef<T> | null>(null)
  const buttonLineRef = useRef<ButtonLineRef>(null)
  const [tableSearchForm, setTableSearchForm] = useState<Record<string, unknown>>(() => ({}))
  const [selectedItems, setSelectedItems] = useState<T[]>([])
  const [tableColumnsWithFilter, setTableColumnsWithFilter] = useState<Table.Column<T>[]>([])
  const byRequestPath = useTableColumnStore((s) => s.byRequestPath)
  const entry = requestPath ? byRequestPath[requestPath] : undefined
  const visibility = entry ?? {}
  /** undefined = 未设置，显示全部；[] = 全部隐藏；非空数组 = 仅显示这些 */
  const visibleTableColumnKeys = visibility.tableKeys
  const visibleSearchKeys = visibility.searchKeys
  const tableOrder = visibility.tableOrder
  const searchOrder = visibility.searchOrder
  const { ref: wrapperRef, height: wrapperHeight } = useElementSize<HTMLDivElement>()
  const { ref: searchFormWrapRef, height: searchFormHeight } = useElementSize<HTMLDivElement>()
  const { isMobile } = useResponsive()

  // 移动端卡片视图状态
  const [mobileData, setMobileData] = useState<T[]>([])
  const [mobileExpandedId, setMobileExpandedId] = useState<string | null>(null)
  const [mobilePagination, setMobilePagination] = useState({ current: 1, pageSize: 10, total: 0 })

  // Handle BaseTable data changes for mobile card view (reactive sync via callback)
  const handleBaseTableDataChange = useCallback((data: T[]) => {
    if (isMobile) {
      setMobileData(data)
      const pagination = tableRef.current?.paginationData ?? { total: 0, pageSize: 10, current: 1 }
      setMobilePagination({
        current: pagination.current ?? pagination.currentPage ?? 1,
        pageSize: pagination.pageSize,
        total: pagination.total,
      })
    }
  }, [isMobile])

  const computedHeight = Math.max(300, wrapperHeight - searchFormHeight - 30 - extraHeight)
  const injectValuesRef = useRef(injectValues)

  useEffect(() => {
    if (injectValuesRef.current === injectValues) return
    injectValuesRef.current = injectValues
    if (!injectValues || !searchFormRef.current) return
    searchFormRef.current.formRef.current?.updateFormValue(injectValues)
    setTableSearchForm({ ...searchFormRef.current.searchData })
    queueMicrotask(() => tableRef.current?.search())
  }, [injectValues])

  const search = useCallback(async () => {
    const merged = { ...searchFormRef.current?.searchData }
    flushSync(() => setTableSearchForm(merged))
    await tableRef.current?.search()
  }, [])

  useEffect(() => {
    if (initQuery) {
      const t = setTimeout(() => tableRef.current?.search(), 200)
      return () => clearTimeout(t)
    }
  }, [initQuery])

  const tableButtonContext = useMemo<TableButtonContext>(() => ({
    modelConfigs, pageTitle, requestPath,
    selectedItems, searchForm: tableSearchForm, search
  }), [modelConfigs, pageTitle, requestPath, selectedItems, tableSearchForm, search])

  const resolvedTableColumns = useMemo(
    () => (typeof tableColumns === 'function'
      ? (_searchForm: object) => (tableColumns as (ctx: TableButtonContext) => Table.Column<T>[])(tableButtonContext)
      : tableColumns),
    [tableColumns, tableButtonContext]
  )

  const resolvedTableColumnsArray = useMemo(
    () => (typeof resolvedTableColumns === 'function'
      ? (resolvedTableColumns as (ctx: TableButtonContext) => Table.Column<T>[])(tableButtonContext)
      : resolvedTableColumns),
    [resolvedTableColumns, tableButtonContext]
  )

  const columnsForTable = useMemo(() => {
    let list =
      visibleTableColumnKeys === undefined
        ? resolvedTableColumnsArray
        : resolvedTableColumnsArray.filter((col, i) =>
            visibleTableColumnKeys.includes(getTableColumnKey(col, i))
          )
    if (tableOrder?.length) {
      const orderMap = new Map(list.map((col, i) => [getTableColumnKey(col, i), col]))
      list = tableOrder.map((k) => orderMap.get(k)).filter((c): c is Table.Column<T> => Boolean(c))
    }
    return list
  }, [resolvedTableColumnsArray, visibleTableColumnKeys, tableOrder])

  // 添加列筛选功能
  useEffect(() => {
    if (!enableFilter) {
      setTableColumnsWithFilter(columnsForTable)
      return
    }
    
    const withFilter = columnsForTable.map(col => {
      // 如果已经有 filter 配置或没有 dataIndex，跳过
      if (col.filters || !col.dataIndex) return col
      
      return {
        ...col,
        filterDropdown: ({
          setSelectedKeys,
          selectedKeys,
          confirm,
          clearFilters
        }: {
          setSelectedKeys: (keys: React.Key[]) => void
          selectedKeys: React.Key[]
          confirm: () => void
          clearFilters: () => void
        }) => (
          <div style={{ padding: 8 }} onKeyDown={(e) => e.stopPropagation()}>
            <Input
              placeholder={`搜索 ${typeof col.title === 'string' ? col.title : ''}`}
              value={selectedKeys[0]}
              onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
              onPressEnter={() => confirm()}
              style={{ width: 188, marginBottom: 8, display: 'block' }}
            />
            <Space>
              <Button
                type="primary"
                onClick={() => confirm()}
                size="small"
                style={{ width: 60 }}
              >
                确定
              </Button>
              <Button
                onClick={() => {
                  clearFilters?.()
                  confirm()
                }}
                size="small"
                style={{ width: 60 }}
              >
                重置
              </Button>
            </Space>
          </div>
        ),
        filterIcon: <FilterOutlined />,
        onFilter: (value: unknown, record: T) => {
          const fieldValue = (record as Record<string, unknown>)[col.dataIndex as string]
          if (fieldValue == null) return false
          return String(fieldValue)
            .toLowerCase()
            .includes(String(value).toLowerCase())
        }
      } as Table.Column<T>
    })
    
    setTableColumnsWithFilter(withFilter)
  }, [columnsForTable, enableFilter])

  const resolvedSearchColumnsArray = useMemo(() => {
    const c = typeof searchColumns === 'function' ? searchColumns({ searchFormData: tableSearchForm }) : searchColumns
    return Array.isArray(c) ? c : []
  }, [searchColumns, tableSearchForm])

  const filteredSearchColumns = useMemo(() => {
    let list =
      visibleSearchKeys === undefined
        ? resolvedSearchColumnsArray
        : resolvedSearchColumnsArray.filter((col) => visibleSearchKeys.includes(col.field))
    if (searchOrder?.length) {
      const orderMap = new Map(list.map((col) => [col.field ?? '', col]))
      list = searchOrder.map((k) => orderMap.get(k)).filter((c): c is FormTypes.BaseFormItemConfig => Boolean(c))
    }
    return list
  }, [resolvedSearchColumnsArray, visibleSearchKeys, searchOrder])

  const buttonColumns = useMemo(() => {
    return buttonFactories.map(f => typeof f === 'function' ? f(tableButtonContext) : f)
  }, [buttonFactories, tableButtonContext])

  const extraButtonColumns = useMemo(() => {
    return extraButtonFactories.map(f => typeof f === 'function' ? f(tableButtonContext) : f)
  }, [extraButtonFactories, tableButtonContext])

  const needSelectable = selectable || enableSelect || buttonColumns.some((b) => b.disabled != null && b.disabled !== false)
  const selectedCount = selectedItems.length
  const selectText = useTranslation('table.selectItems', { num: selectedCount })

  // 导出 Excel
  const handleExport = useCallback(() => {
    const dataToExport = selectedItems.length > 0 ? selectedItems : (tableRef.current?.datasource ?? [])
    
    if (dataToExport.length === 0) {
      message.warning('没有数据可导出')
      return
    }
    
    // 移除不需要导出的列（如操作列）
    const exportColumns = columnsForTable.filter(col => {
      // 排除隐藏列、操作列等
      if (col.dataIndex === undefined) return false
      if (typeof col.title === 'string' && (col.title.includes('操作') || col.title.includes('Actions'))) return false
      return true
    })
    
    // 构建导出数据
    const exportData = dataToExport.map(row => {
      const newRow: Record<string, unknown> = {}
      exportColumns.forEach(col => {
        const key = col.dataIndex as string
        const value = (row as Record<string, unknown>)[key]
        // 处理嵌套对象和特殊值
        newRow[key] = typeof value === 'object' ? JSON.stringify(value) : value ?? ''
      })
      return newRow
    })
    
    const ws = XLSX.utils.json_to_sheet(exportData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Data')
    
    // 设置列宽
    const colWidths = exportColumns.map(col => ({
      wch: Math.max(
        String(col.title ?? '').length,
        10
      )
    }))
    ws['!cols'] = colWidths
    
    XLSX.writeFile(wb, exportFileName)
    message.success(`导出成功，共 ${exportData.length} 条数据`)
  }, [selectedItems, columnsForTable, exportFileName])

  // 批量操作处理
  const handleBatchAction = useCallback((action: BatchAction) => {
    action.onClick(selectedItems, selectedRowKeys)
  }, [selectedItems, selectedRowKeys])

  // 清空选择
  const clearSelectedItems = useCallback(() => {
    setSelectedRowKeys([])
    setSelectedItems([])
    tableRef.current?.clearSelectedItems()
  }, [setSelectedRowKeys])

  const hasLeftButtons = buttonColumns.length > 0
  const leftButtons =
    hasLeftButtons ? (
      <div className="crud-table-row-start">
        <ButtonLine
          ref={buttonLineRef}
          columns={buttonColumns}
        />
        {needSelectable && selectedCount > 0 && (
          <span className="crud-table-selected-count">
            {selectText}
            <CloseOutlined
              className="crud-table-close-icon"
              onClick={clearSelectedItems}
            />
          </span>
        )}
      </div>
    ) : null

  const rightButtons =
    extraButtonColumns.length > 0 ? (
      <ButtonLine
        columns={extraButtonColumns}
      />
    ) : null

  // 批量操作栏
  const BatchActionBar = useMemo(() => {
    if (!enableSelect || selectedCount === 0) return null
    
    return (
      <div 
        style={{ 
          marginBottom: 16, 
          padding: '8px 16px', 
          background: '#f0f0f0', 
          borderRadius: 4,
          display: 'flex',
          alignItems: 'center',
          gap: 12
        }}
      >
        <Space>
          <span style={{ fontWeight: 500 }}>已选择 {selectedCount} 项</span>
          {batchActions.map(action => (
            <Button 
              key={action.key} 
              size="small" 
              onClick={() => handleBatchAction(action)}
            >
              {action.label}
            </Button>
          ))}
          <Button size="small" onClick={clearSelectedItems}>
            取消选择
          </Button>
        </Space>
      </div>
    )
  }, [enableSelect, selectedCount, batchActions, handleBatchAction, clearSelectedItems])

  // 工具栏（包含导出按钮）
  const Toolbar = useMemo(() => {
    if (!enableExport && !BatchActionBar) return null
    
    return (
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>{BatchActionBar}</div>
        {enableExport && (
          <div>
            <Button 
              icon={<DownloadOutlined />} 
              onClick={handleExport}
            >
              导出 Excel
            </Button>
          </div>
        )}
      </div>
    )
  }, [enableExport, handleExport, BatchActionBar])

  useImperativeHandle(
    ref,
    () => ({
      search,
      clearSelectedItems,
      selectedItems,
      selectedRowKeys,
      searchFormRef,
      get paginationData() {
        return tableRef.current?.paginationData ?? { total: 0, pageSize: 25, current: 1, currentPage: 1 }
      },
      get datasource() {
        return tableRef.current?.datasource ?? []
      },
      getSelectedRows: () => selectedItems
    }),
    [search, selectedItems, selectedRowKeys, clearSelectedItems]
  )

  const handleSearchFormSearch = useCallback(async () => {
    const merged = { ...searchFormRef.current?.searchData }
    flushSync(() => setTableSearchForm(merged))
    await tableRef.current?.search()
  }, [])

  // 选择变化处理 - BaseTable passes (items: T[]) but we need keys too
  // We use internal state to track keys based on rows
  const handleSelectionChange = useCallback((rows: T[]) => {
    // Derive keys from rowKey if it's a function, or use the row itself
    const keys = rows.map((row, index) => {
      if (typeof rowKey === 'function') {
        return rowKey(row)
      }
      return String((row as Record<string, unknown>)[rowKey as string] ?? index)
    }) as string[]
    
    setSelectedRowKeys(keys)
    setSelectedItems(rows)
    onSelectionChange?.(keys, rows)
  }, [rowKey, setSelectedRowKeys, onSelectionChange])

  const tableSelectable = selectable || enableSelect || (Array.isArray(buttonColumns) ? buttonColumns.some((b) => b.disabled != null && b.disabled !== false) : true)

  // 获取行的唯一 key
  const getRowKeyValue = useCallback((row: T, index: number): string => {
    if (typeof rowKey === 'function') return rowKey(row)
    if (typeof rowKey === 'string') return String((row as Record<string, unknown>)[rowKey] ?? index)
    return String(index)
  }, [rowKey])

  // 获取单元格显示值
  const getCellValue = (col: Table.Column<T>, record: T): string => {
    const fieldKey = col.dataIndex ?? (col as any).field
    const value = fieldKey ? (record as Record<string, unknown>)[fieldKey as string] : undefined
    if (col.render) {
      // 调用 render 函数获取显示值（不传 index 避免 TS 错误）
      const rendered = col.render(value, record, 0)
      if (typeof rendered === 'string') return rendered
      if (typeof rendered === 'number') return String(rendered)
      // ReactNode -> 取 textContent 近似
      if (rendered && typeof rendered === 'object' && 'props' in (rendered as any)) {
        return String((rendered as any).props?.children ?? value ?? '')
      }
      return String(value ?? '')
    }
    if (value == null) return ''
    if (typeof value === 'object') return JSON.stringify(value)
    return String(value)
  }

  // 移动端分页变化
  const handleMobilePageChange = useCallback((page: number, pageSize: number) => {
    setMobilePagination(prev => ({ ...prev, current: page, pageSize }))
    // 触发 CrudTable 重新查询
    searchFormRef.current?.formRef?.current?.updateFormValue({ page, pageSize })
    tableRef.current?.search()
  }, [])

  // 移动端卡片列表视图
  const MobileCardList = useMemo(() => {
    if (!isMobile || mobileData.length === 0) return null

    const primaryCols = columnsForTable.filter(col => !col.hide && col.visible !== false).slice(0, 3)
    const expandedCols = columnsForTable.filter(col => !col.hide && col.visible !== false)

    return (
      <div className="mobile-card-list">
        {mobileData.map((record, index) => {
          const rowKey = getRowKeyValue(record, index)
          const isExpanded = mobileExpandedId === rowKey
          const colsToShow = isExpanded ? expandedCols : primaryCols
          return (
            <Card
              key={rowKey}
              size="small"
              className={`mobile-card-item ${isExpanded ? 'mobile-card-expanded' : ''}`}
              onClick={() => setMobileExpandedId(isExpanded ? null : rowKey)}
              title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>
                    {getCellValue(primaryCols[0] ?? {} as Table.Column<T>, record) || `#${index + 1}`}
                  </span>
                  {isExpanded ? <UpOutlined style={{ fontSize: 12 }} /> : <DownOutlined style={{ fontSize: 12 }} />}
                </div>
              }
              style={{ marginBottom: 8, cursor: 'pointer' }}
              styles={{ body: { padding: '8px 12px' } }}
            >
              {colsToShow.map((col, colIndex) => {
                const isPrimary = colIndex === 0 && !isExpanded
                return (
                  <div
                    key={(col.dataIndex as string) || colIndex}
                    className={`mobile-card-field ${isPrimary ? 'mobile-card-field-primary' : ''}`}
                    style={isPrimary ? {} : { opacity: 0.75 }}
                  >
                    {!isPrimary && (
                      <span className="mobile-card-field-label">
                        {typeof col.title === 'string' ? col.title : colIndex + 1}
                      </span>
                    )}
                    <span className="mobile-card-field-value">
                      {getCellValue(col, record) || <span style={{ color: '#ccc' }}>—</span>}
                    </span>
                  </div>
                )
              })}
            </Card>
          )
        })}

        {/* 移动端分页 */}
        {mobilePagination.total > 0 && (
          <div style={{ marginTop: 12, textAlign: 'center' }}>
            <Pagination
              size="small"
              current={mobilePagination.current}
              pageSize={mobilePagination.pageSize}
              total={mobilePagination.total}
              onChange={handleMobilePageChange}
              showSizeChanger
              showQuickJumper
            />
          </div>
        )}
      </div>
    )
  }, [isMobile, mobileData, mobileExpandedId, mobilePagination, columnsForTable, getRowKeyValue, handleMobilePageChange])

  return (
    <div ref={wrapperRef} className="crud-table-wrapper" style={{ height: '100%', minHeight: 400 }}>
      <div ref={searchFormWrapRef} className="search-form-container">
        <SearchForm
          ref={searchFormRef}
          columns={filteredSearchColumns}
          defaultValues={injectValues}
          search={handleSearchFormSearch}
          reset={reset}
          onSearchDataChange={setTableSearchForm}
          leftButtons={(typeof buttonColumns === 'function' || (Array.isArray(buttonColumns) && buttonColumns.length < 6)) ? leftButtons : undefined}
          rightButtons={rightButtons}
          extraButtons={extraButtons}
          settingIcon={showSettingIcon && requestPath ? (
            <TableSettingIcon
              requestPath={requestPath}
              searchColumns={resolvedSearchColumnsArray}
              tableColumns={resolvedTableColumnsArray}
            />
          ) : undefined}
        />
      </div>
      {typeof buttonColumns !== 'function' && Array.isArray(buttonColumns) && buttonColumns.length >= 6 && leftButtons}
      {Toolbar}
      {MobileCardList}
      {!isMobile && (
        <BaseTable<T>
          ref={tableRef}
          attrs={tableAttrs as TableProps<T>}
          columns={tableColumnsWithFilter}
          searchForm={tableSearchForm}
          height={computedHeight}
          key={requestPath}
          requestPath={requestPath}
          rowKey={rowKey}
          processSearchData={processSearchData}
          selectable={tableSelectable}
          onSelectedItemsChange={handleSelectionChange}
          onDataChange={handleBaseTableDataChange}
          initQuery={initQuery}
        />
      )}
    </div>
  )
}

export default CrudTable
