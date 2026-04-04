import { useMemo, useCallback } from 'react'
import { Checkbox, Popover, Space, Tabs } from 'antd'
import { SettingOutlined, ArrowUpOutlined, ArrowDownOutlined, HolderOutlined } from '@ant-design/icons'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Form as FormTypes } from '@/types'
import type { TableButtonContext } from '@/utils/tableUtils'
import {
  useTableColumnStore,
  useVisibleTableKeys,
  useVisibleSearchKeys,
  toStoredTableColumn,
  toStoredSearchColumn
} from '@/store/useTableColumnStore'
import { useTranslation } from '@/hooks/useTranslation'
import './TableSettingIcon.scss'

type TableColumn<T> = Table.Column<T>

export const SETTING_TAB_KEYS = ['search', 'table'] as const
export type SettingTabKey = (typeof SETTING_TAB_KEYS)[number]

export function getTableColumnKey<T>(col: TableColumn<T>, index: number): string {
  const k = col.key ?? (typeof col.dataIndex === 'string' ? col.dataIndex : Array.isArray(col.dataIndex) ? (col.dataIndex as string[]).join('.') : undefined)
  return (k as string) ?? `col-${index}`
}

function getTableColumnTitle<T>(col: TableColumn<T>): string {
  const t = col.title
  if (typeof t === 'string') return t
  return (col.dataIndex as string) ?? ''
}

function reorder<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  const next = [...list]
  const [removed] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, removed)
  return next
}

function SortableRow({
  id,
  children,
  className = ''
}: {
  id: string
  children: React.ReactNode
  className?: string
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id
  })
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  }
  return (
    <div ref={setNodeRef} style={style} className={`table-setting-sortable-row ${className}`}>
      <span className="table-setting-drag-handle" {...attributes} {...listeners} aria-hidden>
        <HolderOutlined />
      </span>
      {children}
    </div>
  )
}

function SettingContent<T extends object = object>(props: {
  requestPath: string
  searchColumns: FormTypes.BaseFormItemConfig[] | ((data: { searchFormData: Record<string, unknown> }) => FormTypes.BaseFormItemConfig[])
  tableColumns: TableColumn<T>[] | ((searchForm: object) => TableColumn<T>[]) | ((ctx: TableButtonContext) => TableColumn<T>[])
}) {
  const { requestPath, searchColumns, tableColumns } = props
  const visibleTableColumnKeys = useVisibleTableKeys(requestPath)
  const visibleSearchKeys = useVisibleSearchKeys(requestPath)
  const byRequestPath = useTableColumnStore((s) => s.byRequestPath)
  const entry = byRequestPath[requestPath]
  const searchOrder = entry?.searchOrder
  const tableOrder = entry?.tableOrder
  const setVisibleTableKeys = useTableColumnStore((s) => s.setVisibleTableKeys)
  const setVisibleSearchKeys = useTableColumnStore((s) => s.setVisibleSearchKeys)
  const setSearchOrder = useTableColumnStore((s) => s.setSearchOrder)
  const setTableOrder = useTableColumnStore((s) => s.setTableOrder)
  const noSearchItemsText = useTranslation('tableSetting.noSearchItems')
  const noTableColumnsText = useTranslation('tableSetting.noTableColumns')
  const tabSearchLabel = useTranslation('tableSetting.tabSearch')
  const tabTableLabel = useTranslation('tableSetting.tabTable')

  const searchItems = Array.isArray(searchColumns) ? searchColumns : []
  const tableItems = Array.isArray(tableColumns) ? tableColumns : []

  const orderedSearchItems = useMemo(() => {
    if (!searchOrder?.length) return searchItems
    const orderSet = new Set(searchOrder)
    const inOrder = searchOrder
      .map((k) => {
        const byField = searchItems.find((c) => (c.field ?? '') === k)
        if (byField) return byField
        const idx = parseInt(k.replace(/^search-/, ''), 10)
        if (!Number.isNaN(idx) && searchItems[idx]) return searchItems[idx]
        return null
      })
      .filter((c): c is FormTypes.BaseFormItemConfig => Boolean(c))
    const rest = searchItems.filter(
      (c, i) => !orderSet.has(c.field ?? '') && !orderSet.has(`search-${i}`)
    )
    return [...inOrder, ...rest]
  }, [searchItems, searchOrder])

  const tableItemsWithKeys = useMemo(
    () => tableItems.map((col, i) => ({ col, key: getTableColumnKey(col, i) })),
    [tableItems]
  )
  const orderedTableItems = useMemo(() => {
    if (!tableOrder?.length) return tableItemsWithKeys
    const orderSet = new Set(tableOrder)
    const inOrder = tableOrder
      .map((k) => tableItemsWithKeys.find(({ key }) => key === k))
      .filter((x): x is { col: TableColumn<T>; key: string } => Boolean(x))
    const rest = tableItemsWithKeys.filter(({ key }) => !orderSet.has(key))
    return [...inOrder, ...rest]
  }, [tableItemsWithKeys, tableOrder])

  const searchKeys = useMemo(() => searchItems.map((item) => item.field ?? '').filter(Boolean), [searchItems])
  const searchVisibleSet = useMemo(
    () => new Set(visibleSearchKeys !== undefined ? visibleSearchKeys : searchKeys),
    [visibleSearchKeys, searchKeys]
  )
  const toggleSearch = (key: string, checked: boolean) => {
    const next = checked ? [...searchVisibleSet, key] : [...searchVisibleSet].filter((k) => k !== key)
    const snapshot = next
      .map((k) => searchItems.find((c) => (c.field ?? '') === k))
      .filter(Boolean)
      .map((c) => toStoredSearchColumn(c as Record<string, unknown>))
    setVisibleSearchKeys(requestPath, next, snapshot)
  }

  const tableKeys = useMemo(() => tableItems.map((col, i) => getTableColumnKey(col, i)), [tableItems])
  const visibleSet = useMemo(
    () => new Set(visibleTableColumnKeys !== undefined ? visibleTableColumnKeys : tableKeys),
    [visibleTableColumnKeys, tableKeys]
  )
  const toggleTable = (key: string, checked: boolean) => {
    const next = checked ? [...visibleSet, key] : [...visibleSet].filter((k) => k !== key)
    const snapshot = next
      .map((k) => tableItems.find((c, i) => getTableColumnKey(c, i) === k))
      .filter(Boolean)
      .map((c) => toStoredTableColumn(c as Record<string, unknown>))
    setVisibleTableKeys(requestPath, next, snapshot)
  }

  const moveSearch = useCallback(
    (index: number, direction: 'up' | 'down') => {
      const toIndex = direction === 'up' ? index - 1 : index + 1
      if (toIndex < 0 || toIndex >= orderedSearchItems.length) return
      const next = reorder(orderedSearchItems, index, toIndex)
      setSearchOrder(requestPath, next.map((c) => c.field ?? '').filter(Boolean))
    },
    [orderedSearchItems, requestPath, setSearchOrder]
  )
  const moveTable = useCallback(
    (index: number, direction: 'up' | 'down') => {
      const toIndex = direction === 'up' ? index - 1 : index + 1
      if (toIndex < 0 || toIndex >= orderedTableItems.length) return
      const next = reorder(orderedTableItems, index, toIndex)
      setTableOrder(requestPath, next.map(({ key }) => key))
    },
    [orderedTableItems, requestPath, setTableOrder]
  )

  const searchIds = useMemo(
    () => orderedSearchItems.map((item, i) => item.field ?? `search-${i}`),
    [orderedSearchItems]
  )
  const tableIds = useMemo(
    () => orderedTableItems.map(({ key }) => key),
    [orderedTableItems]
  )

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const onSearchDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      if (!over || active.id === over.id) return
      const oldIndex = searchIds.indexOf(active.id as string)
      const newIndex = searchIds.indexOf(over.id as string)
      if (oldIndex === -1 || newIndex === -1) return
      const nextIds = arrayMove(searchIds, oldIndex, newIndex)
      setSearchOrder(requestPath, nextIds)
    },
    [requestPath, searchIds, setSearchOrder]
  )
  const onTableDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      if (!over || active.id === over.id) return
      const oldIndex = tableIds.indexOf(active.id as string)
      const newIndex = tableIds.indexOf(over.id as string)
      if (oldIndex === -1 || newIndex === -1) return
      const nextIds = arrayMove(tableIds, oldIndex, newIndex)
      setTableOrder(requestPath, nextIds)
    },
    [requestPath, setTableOrder, tableIds]
  )

  const searchPanel = (
    <Space direction="vertical" style={{ width: '100%' }} size={4}>
      {orderedSearchItems.length === 0 && <span style={{ color: '#999' }}>{noSearchItemsText}</span>}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onSearchDragEnd}>
        <SortableContext items={searchIds} strategy={verticalListSortingStrategy}>
          {orderedSearchItems.map((item, index) => {
            const key = item.field ?? `search-${index}`
            const id = key
            return (
              <SortableRow key={id} id={id}>
                <div className="table-setting-order-row">
                  <span className="table-setting-order-icons">
                    {index > 0 ? (
                      <ArrowUpOutlined
                        className="table-setting-order-btn"
                        onClick={(e) => { e.stopPropagation(); moveSearch(index, 'up') }}
                        aria-hidden
                      />
                    ) : (
                      <span className="table-setting-order-placeholder" aria-hidden>
                        <ArrowUpOutlined className="table-setting-order-btn" />
                      </span>
                    )}
                    {index < orderedSearchItems.length - 1 ? (
                      <ArrowDownOutlined
                        className="table-setting-order-btn"
                        onClick={(e) => { e.stopPropagation(); moveSearch(index, 'down') }}
                        aria-hidden
                      />
                    ) : (
                      <span className="table-setting-order-placeholder" aria-hidden>
                        <ArrowDownOutlined className="table-setting-order-btn" />
                      </span>
                    )}
                  </span>
                  <Checkbox
                    checked={searchVisibleSet.has(item.field ?? '')}
                    onChange={(e) => toggleSearch(item.field ?? '', e.target.checked)}
                  >
                    {item.title}
                  </Checkbox>
                </div>
              </SortableRow>
            )
          })}
        </SortableContext>
      </DndContext>
    </Space>
  )

  const tablePanel = (
    <Space direction="vertical" style={{ width: '100%' }} size={4}>
      {orderedTableItems.length === 0 && <span style={{ color: '#999' }}>{noTableColumnsText}</span>}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onTableDragEnd}>
        <SortableContext items={tableIds} strategy={verticalListSortingStrategy}>
          {orderedTableItems.map(({ col, key }, index) => {
            const checked = visibleSet.has(key)
            return (
              <SortableRow key={key} id={key}>
                <div className="table-setting-order-row">
                  <span className="table-setting-order-icons">
                    {index > 0 ? (
                      <ArrowUpOutlined
                        className="table-setting-order-btn"
                        onClick={(e) => { e.stopPropagation(); moveTable(index, 'up') }}
                        aria-hidden
                      />
                    ) : (
                      <span className="table-setting-order-placeholder" aria-hidden>
                        <ArrowUpOutlined className="table-setting-order-btn" />
                      </span>
                    )}
                    {index < orderedTableItems.length - 1 ? (
                      <ArrowDownOutlined
                        className="table-setting-order-btn"
                        onClick={(e) => { e.stopPropagation(); moveTable(index, 'down') }}
                        aria-hidden
                      />
                    ) : (
                      <span className="table-setting-order-placeholder" aria-hidden>
                        <ArrowDownOutlined className="table-setting-order-btn" />
                      </span>
                    )}
                  </span>
                  <Checkbox checked={checked} onChange={(e) => toggleTable(key, e.target.checked)}>
                    {getTableColumnTitle(col) || key}
                  </Checkbox>
                </div>
              </SortableRow>
            )
          })}
        </SortableContext>
      </DndContext>
    </Space>
  )

  const tabItems = [
    { key: SETTING_TAB_KEYS[0], label: tabSearchLabel, children: searchPanel },
    { key: SETTING_TAB_KEYS[1], label: tabTableLabel, children: tablePanel }
  ]

  return <Tabs size="small" items={tabItems} />
}

export function TableSettingIcon<T extends object = object>(props: {
  /** 表格请求路径，作为 store 的 key，显隐由此唯一控制并持久化 */
  requestPath: string
  /** 搜索表单列配置，用于「搜索」Tab 的 Checkbox 列表 */
  searchColumns: FormTypes.BaseFormItemConfig[] | ((data: { searchFormData: Record<string, unknown> }) => FormTypes.BaseFormItemConfig[])
  tableColumns: TableColumn<T>[] | ((searchForm: object) => TableColumn<T>[]) | ((ctx: TableButtonContext) => TableColumn<T>[])
}) {
  return (
    <Popover
      content={
        <SettingContent
          requestPath={props.requestPath}
          searchColumns={props.searchColumns}
          tableColumns={props.tableColumns}
        />
      }
      trigger="click"
      placement="bottom"
    >
      <SettingOutlined style={{ cursor: 'pointer' }} />
    </Popover>
  )
}
