import { useRef, useState, useCallback, useEffect, useImperativeHandle, useMemo } from 'react'
import { flushSync } from 'react-dom'
import { CloseOutlined } from '@ant-design/icons'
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
import { DEFAULT_BUTTON_FACTORIES } from '@/utils/tableUtils'
import type { ButtonColumnFactory, TableButtonContext } from '@/utils/tableUtils'
import { useTableColumnStore } from '@/store/useTableColumnStore'
import './index.scss'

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
}

export interface CrudTableRef<T = object> {
  search: () => Promise<void>
  clearSelectedItems: () => void
  selectedItems: T[]
  searchFormRef: React.RefObject<SearchFormRef | null>
  paginationData: Table.Pagination
  datasource: T[]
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
    showSettingIcon = true
  } = props
  const buttonFactories = buttonColumnsProp ?? DEFAULT_BUTTON_FACTORIES

  const searchFormRef = useRef<SearchFormRef | null>(null)
  const tableRef = useRef<BaseTableRef<T> | null>(null)
  const buttonLineRef = useRef<ButtonLineRef>(null)
  const [tableSearchForm, setTableSearchForm] = useState<Record<string, unknown>>(() => ({}))
  const [selectedItems, setSelectedItems] = useState<T[]>([])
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

  const needSelectable = selectable || buttonColumns.some((b) => b.disabled != null && b.disabled !== false)
  const selectedCount = selectedItems.length
  const selectText = useTranslation('table.selectItems', { num: selectedCount })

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
              onClick={() => tableRef.current?.clearSelectedItems()}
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

  useImperativeHandle(
    ref,
    () => ({
      search,
      clearSelectedItems: () => tableRef.current?.clearSelectedItems(),
      selectedItems,
      searchFormRef,
      get paginationData() {
        return tableRef.current?.paginationData ?? { total: 0, pageSize: 25, current: 1, currentPage: 1 }
      },
      get datasource() {
        return tableRef.current?.datasource ?? []
      }
    }),
    [search, selectedItems]
  )

  const handleSearchFormSearch = useCallback(async () => {
    const merged = { ...searchFormRef.current?.searchData }
    flushSync(() => setTableSearchForm(merged))
    await tableRef.current?.search()
  }, [])

  const tableSelectable = selectable || (Array.isArray(buttonColumns) ? buttonColumns.some((b) => b.disabled != null && b.disabled !== false) : true)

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
      <BaseTable<T>
        ref={tableRef}
        attrs={tableAttrs as TableProps<T>}
        columns={columnsForTable}
        searchForm={tableSearchForm}
        height={computedHeight }
        key={requestPath}
        requestPath={requestPath}
        rowKey={rowKey}
        processSearchData={processSearchData}
        selectable={tableSelectable}
        onSelectedItemsChange={setSelectedItems}
        initQuery={initQuery}
      />
    </div>
  )
}

export default CrudTable
