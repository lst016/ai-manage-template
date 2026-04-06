import { Table, TableProps, Empty, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { CopyOutlined } from '@ant-design/icons'
import { message } from 'antd'
import {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useImperativeHandle
} from 'react'
import './index.scss'
import { filterEmptyFields, reduceData } from '@/utils'
import { usePagination } from '@/hooks'
import { useDictStore } from '@/store/useDictStore'
import copy from 'copy-to-clipboard'

/** 基础表格组件 props */
export interface BaseTableProps<T = object> {
  ref?: React.Ref<BaseTableRef<T>>
  attrs?: TableProps<T>
  columns: Table.Column<T>[] | ((searchForm: object) => Table.Column<T>[])
  searchForm?: object
  pageSize?: number
  pageSizes?: number[]
  showPagination?: boolean
  selectable?: boolean
  size?: 'small' | 'middle' | 'large'
  height?: number
  requestPath?: string
  rowKey?: string | ((row: T) => string)
  processSearchData?: (param: object) => object
  onBeforeSearch?: () => void
  onSelectedItemsChange?: (items: T[]) => void
  onDataChange?: (data: T[]) => void
  initQuery?: boolean
}

/** 表格 ref 暴露的方法与数据 */
export interface BaseTableRef<T = object> {
  search: () => Promise<void>
  clearSelectedItems: () => void
  selectedItems: T[]
  paginationData: Table.Pagination
  datasource: T[]
}

/** 将业务列配置转为 antd Columns */
function buildColumns<T>(cols: Table.Column<T>[]): ColumnsType<T> {
  return cols
    .filter((c) => !c.hide && c.visible !== false)
    .map((col) => {
      const fieldKey = col.dataIndex ?? col.field
      const key = col.key ?? fieldKey ?? col.title

      const copyText = (text: string) => {
        const ok = copy(text)
        if (ok) {
          message.success('复制成功')
        } else {
          message.error('复制失败')
        }
      }

      return {
        title: col.title,
        dataIndex: fieldKey,
        key: col.title ?? fieldKey,
        width: col.width,
        ellipsis: true,
        sortable: col.sortable,
        ...(col.attrs as Record<string, unknown>),
        render: (val: unknown, record: T, index: number) => {
          if (col.render) return col.render(val, record, index)
          const cellValue = val ?? record[(fieldKey as keyof T) ?? key]
          const str = col.dataType
            ? String(reduceData(cellValue, col.dataType, col) ?? '')
            : typeof cellValue === 'object'
              ? JSON.stringify(cellValue)
              : String(cellValue ?? '')
          const useTooltip = col.showTooltip === true
          const cellContent = (
            <span className="base-table-cell-ellipsis">{str}</span>
          )
          if (col.copyable) {
            const copyNode = (
              <span className="base-table-copy">
                {cellContent}
                <CopyOutlined
                  className="base-table-copy-icon"
                  onClick={() => copyText(str)}
                />
              </span>
            )
            return useTooltip ? <Tooltip title={str}>{copyNode}</Tooltip> : copyNode
          }
          return useTooltip ? <Tooltip title={str}>{cellContent}</Tooltip> : cellContent
        }
      }
    })
}

function BaseTable<T extends object = object>(props: BaseTableProps<T>) {
  const { ref, ...rest } = props
  const {
    attrs = {},
    columns: columnsProp,
    searchForm = {},
    pageSize: initialPageSize = 25,
    pageSizes = [25, 50, 100, 150, 200],
    showPagination = true,
    selectable = false,
    size = 'small',
    height = 400,
    requestPath = '',
    rowKey,
    processSearchData,
    onBeforeSearch,
    onSelectedItemsChange,
    onDataChange,
    initQuery = true
  } = rest

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const fetchRemoteDict = useDictStore((s) => s.fetchRemoteDict)
  const remoteDicts = useDictStore((s) => s.remote)

  const resolvedColumns = useMemo(() => {
    return typeof columnsProp === 'function' ? columnsProp(searchForm) : columnsProp
  }, [columnsProp, searchForm])

  useEffect(() => {
    const cols = Array.isArray(resolvedColumns) ? resolvedColumns : []
    cols.forEach((col) => {
      const extra = col.extra as { type?: string; key?: string } | undefined
      if (col.dataType === 'dict' && extra?.type === 'remote' && extra.key) {
        fetchRemoteDict(extra.key)
      }
    })
  }, [resolvedColumns, fetchRemoteDict])

  /** 列配置 */
  const tableColumns = useMemo(() => {
    return buildColumns(resolvedColumns)
  }, [resolvedColumns, remoteDicts])

  const requestParams = useMemo(() => {
    const filtered = filterEmptyFields(searchForm)
    return (processSearchData ? processSearchData(filtered) : filtered) as Record<string, unknown>
  }, [searchForm, processSearchData])

  const { paginationState, paginatedData, pageSearch, tableChange } = usePagination<T>(requestPath, {
    mode: 'table',
    pageSize: initialPageSize,
    auto: false
  })

  const dataSource = paginatedData

  // Notify parent when data changes (for mobile card view sync)
  useEffect(() => {
    onDataChange?.(dataSource)
  }, [dataSource, onDataChange])

  const tableRowKey = useMemo(() => {
    if (rowKey) return rowKey as TableProps<T>['rowKey']
    return ((_record: T) => String(dataSource.indexOf(_record))) as TableProps<T>['rowKey']
  }, [rowKey, dataSource])
  const loading = paginationState.loading

  useEffect(() => {
    if (!requestPath || initQuery === false) return
    onBeforeSearch?.()
    pageSearch(requestParams)
  }, [requestPath, initQuery])

  useEffect(() => {
    setSelectedRowKeys([])
    onSelectedItemsChange?.([])
  }, [dataSource, requestPath, onSelectedItemsChange])

  const handleTableChange: TableProps<T>['onChange'] = (pag, _, sorter) => {
    if (!pag) return
    const current = pag.current ?? 1
    const pageSize = pag.pageSize ?? initialPageSize

    const sortConditions = Array.isArray(sorter)
      ? sorter
        .map((s) => ({
          column: (s as any).field,
          asc: (s as any).order === 'ascend'
        }))
        .filter((s) => s.column)
      : (sorter as any)?.field
        ? [
          {
            column: (sorter as any).field,
            asc: (sorter as any).order === 'ascend'
          }
        ]
        : []

    onBeforeSearch?.()
    tableChange({ currentPage: current, pageSize, sortConditions }, requestParams)

    setSelectedRowKeys([])
  }

  const selectedItems = dataSource.filter((row, i) => {
    const k = typeof tableRowKey === 'function' ? tableRowKey(row, i) : (row as any)?.[tableRowKey]
    return selectedRowKeys.includes(k as React.Key)
  })

  const getRowKeyValue = useCallback((row: T, index: number) => {
    const k = typeof tableRowKey === 'function'
      ? tableRowKey(row, index)
      : (row as any)?.[tableRowKey as any]
    return k as React.Key
  }, [tableRowKey])

  useImperativeHandle(
    ref,
    () => ({
      search: async () => {
        onBeforeSearch?.()
        await pageSearch(requestParams)
      },
      clearSelectedItems: () => {
        setSelectedRowKeys([])
        onSelectedItemsChange?.([])
      },
      selectedItems,
      paginationData: {
        total: paginationState.totalItems,
        pageSize: paginationState.pageSize,
        current: paginationState.currentPage,
        currentPage: paginationState.currentPage,
        pageSizes,
        sortConditions: paginationState.sortConditions
      },
      datasource: dataSource
    }),
    [pageSearch, requestParams, selectedItems, paginationState, dataSource, pageSizes, onBeforeSearch]
  )

  const rowSelection = selectable
    ? {
      selectedRowKeys,
      onChange: (keys: React.Key[], rows: T[]) => {
        setSelectedRowKeys(keys)
        onSelectedItemsChange?.([...rows])
      }
    }
    : undefined

  const tableBodyHeight = useMemo(() => (showPagination ? height - 80 : height), [height, showPagination])

  return (
    <div
      className="base-table-container"
      style={{
        height,
        ['--table-body-height' as string]: `${tableBodyHeight}px`
      }}
    >
      <Table<T>
        size={size}
        key={requestPath}
        scroll={{ y: tableBodyHeight }}
        rowKey={tableRowKey}
        columns={tableColumns}
        dataSource={dataSource}
        loading={loading}
        rowSelection={rowSelection}
        onRow={selectable
          ? (record, index) => ({
            onClick: (e) => {
              const el = e.target as HTMLElement | null
              if (el?.closest?.('a,button,input,textarea,select,.ant-checkbox-wrapper,.ant-radio-wrapper,.base-table-copy-icon')) return
              const i = index ?? 0
              const k = getRowKeyValue(record, i)
              const nextKeys = selectedRowKeys.includes(k)
                ? selectedRowKeys.filter((x) => x !== k)
                : [...selectedRowKeys, k]
              setSelectedRowKeys(nextKeys)
              const nextRows = dataSource.filter((r, idx) => nextKeys.includes(getRowKeyValue(r, idx)))
              onSelectedItemsChange?.([...nextRows])
            }
          })
          : undefined}
        onChange={handleTableChange}
        locale={{
          emptyText: (
            <div className="base-table-empty" style={{ height: tableBodyHeight - 20 }}>
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
            </div>
          )
        }}
        pagination={
          showPagination
            ? {
              current: paginationState.currentPage,
              total: paginationState.totalItems,
              pageSize: paginationState.pageSize,
              pageSizeOptions: pageSizes,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (t) => `共 ${t} 条`
            }
            : false
        }
        {...attrs}
      />
    </div>
  )
}

export default BaseTable
