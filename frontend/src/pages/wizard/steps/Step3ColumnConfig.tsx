import { useEffect, useState } from 'react'
import { Card, Table, Checkbox, Select, Tag, Space, message, Typography, InputNumber, Button, Tooltip, Input } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useWizardStore, ColumnConfig } from '../../../store/wizardStore'
import { getColumns, ColumnDTO } from '../../../api/config'

const { Option } = Select
const { Text } = Typography

// 自动识别枚举选项
function inferEnumOptions(field: string): ColumnConfig['options'] {
  const lowerField = field.toLowerCase()
  
  // status 类字段
  if (lowerField.includes('status') || lowerField.includes('状态')) {
    return [
      { label: '正常', value: 1, color: 'green' },
      { label: '禁用', value: 0, color: 'red' }
    ]
  }
  
  // deleted 类字段
  if (lowerField.includes('deleted') || lowerField.includes('删除')) {
    return [
      { label: '未删', value: 0, color: 'green' },
      { label: '已删', value: 1, color: 'red' }
    ]
  }
  
  // gender 类字段
  if (lowerField.includes('gender') || lowerField.includes('性别')) {
    return [
      { label: '男', value: 1 },
      { label: '女', value: 0 }
    ]
  }
  
  // type 类字段 (通用枚举)
  if (lowerField.includes('type') || lowerField.includes('类型')) {
    return [
      { label: '启用', value: 1, color: 'green' },
      { label: '禁用', value: 0, color: 'red' }
    ]
  }
  
  return null
}

// 自动识别列类型
function inferColumnType(field: string, dbType: string): ColumnConfig['type'] {
  const lowerField = field.toLowerCase()
  const lowerType = dbType.toLowerCase()
  
  // 图片字段
  if (lowerField.includes('avatar') || lowerField.includes('photo') || 
      lowerField.includes('image') || lowerField.includes('头像') || lowerField.includes('图片')) {
    return 'image'
  }
  
  // 枚举字段
  if (lowerField.includes('status') || lowerField.includes('deleted') || 
      lowerField.includes('gender') || lowerField.includes('type') ||
      lowerField.includes('状态') || lowerField.includes('性别') || lowerField.includes('类型')) {
    return 'enum'
  }
  
  // 文本类型
  if (lowerType.includes('varchar') || lowerType.includes('text') || lowerType.includes('char')) {
    return 'input'
  }
  
  // 日期时间
  if (lowerType.includes('datetime') || lowerType.includes('timestamp') || lowerType.includes('date')) {
    return 'dateRange'  // 默认范围选择
  }
  
  // 数字
  if (lowerType.includes('int') || lowerType.includes('bigint') || 
      lowerType.includes('decimal') || lowerType.includes('float')) {
    return 'number'
  }
  
  return 'input'
}

// 列信息接口
interface ColumnInfo extends ColumnDTO {
  key: string
  // 本地配置状态
  inSearch: boolean
  inTable: boolean
  inForm: boolean
  formType: ColumnConfig['type']
  title: string
  visible: boolean
  order: number
  width?: number
  fixed?: 'left' | 'right' | false
  options: { label: string; value: any; color?: string }[]
}

// 可拖拽的行组件
interface SortableRowProps {
  column: ColumnInfo
  onUpdate: (col: ColumnInfo) => void
  onDelete: (key: string) => void
}

function SortableColumnRow({ column, onUpdate, onDelete }: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: column.key })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    backgroundColor: isDragging ? '#f5f5f5' : 'transparent'
  }

  return (
    <tr ref={setNodeRef} style={style} {...attributes}>
      {/* 拖拽手柄 */}
      <td style={{ width: 50, textAlign: 'center', cursor: 'grab' }}>
        <Button 
          type="text" 
          size="small" 
          icon={<span style={{ cursor: 'grab' }}>⋮⋮</span>}
          {...listeners}
          disabled={column.columnKey === 'PRI'}  // 主键不可拖拽
        />
      </td>
      
      {/* 显示/隐藏 */}
      <td style={{ width: 80, textAlign: 'center' }}>
        <Tooltip title="表格中显示">
          <Checkbox
            checked={column.inTable}
            onChange={(e) => onUpdate({ ...column, inTable: e.target.checked })}
            disabled={column.columnKey === 'PRI'}
          />
        </Tooltip>
      </td>
      
      {/* 字段名 */}
      <td style={{ width: 150 }}>
        <Text code>{column.columnName}</Text>
        {column.columnKey === 'PRI' && <Tag color="red" style={{ marginLeft: 4 }}>PK</Tag>}
        {column.isNullable === 'YES' && <Tag color="blue" style={{ marginLeft: 4 }}>N</Tag>}
      </td>
      
      {/* 标题 */}
      <td style={{ width: 150 }}>
        <Input
          value={column.title}
          onChange={(e) => onUpdate({ ...column, title: e.target.value })}
          size="small"
          placeholder="列标题"
        />
      </td>
      
      {/* 数据库类型 */}
      <td style={{ width: 120 }}>
        <Text type="secondary">{column.columnType}</Text>
      </td>
      
      {/* 表单组件 */}
      <td style={{ width: 130 }}>
        <Select
          value={column.formType}
          onChange={(value) => {
            const updated = { ...column, formType: value }
            // 如果切换到 enum 类型，自动推断选项
            if (value === 'enum') {
              updated.options = inferEnumOptions(column.columnName) || []
            } else {
              updated.options = []
            }
            onUpdate(updated)
          }}
          size="small"
          style={{ width: 100 }}
        >
          <Option value="input">输入框</Option>
          <Option value="number">数字</Option>
          <Option value="date">日期</Option>
          <Option value="dateRange">日期范围</Option>
          <Option value="select">下拉</Option>
          <Option value="enum">枚举</Option>
          <Option value="image">图片</Option>
          <Option value="password">密码</Option>
        </Select>
      </td>
      
      {/* 列宽 */}
      <td style={{ width: 100 }}>
        <InputNumber
          value={column.width}
          onChange={(value) => onUpdate({ ...column, width: value || undefined })}
          size="small"
          placeholder="auto"
          min={50}
          max={500}
          style={{ width: 70 }}
        />
      </td>
      
      {/* 固定列 */}
      <td style={{ width: 100 }}>
        <Select
          value={column.fixed || false}
          onChange={(value) => onUpdate({ ...column, fixed: value })}
          size="small"
          style={{ width: 70 }}
          allowClear
          placeholder="不固定"
        >
          <Option value={false}>不固定</Option>
          <Option value="left">左固定</Option>
          <Option value="right">右固定</Option>
        </Select>
      </td>
      
      {/* 枚举选项 */}
      <td style={{ minWidth: 150 }}>
        {column.formType === 'enum' ? (
          column.options && column.options.length > 0 ? (
            <Space size={[4, 4]} wrap>
              {column.options.map((opt, idx) => (
                <Tag key={idx} color={opt.color}>
                  {opt.label}: {opt.value}
                </Tag>
              ))}
            </Space>
          ) : (
            <Text type="secondary">无可用选项</Text>
          )
        ) : (
          <Text type="secondary">-</Text>
        )}
      </td>
      
      {/* 删除 */}
      <td style={{ width: 60, textAlign: 'center' }}>
        <Button 
          type="text" 
          danger 
          size="small"
          disabled={column.columnKey === 'PRI'}  // 主键不可删除
          onClick={() => onDelete(column.key)}
        >
          删除
        </Button>
      </td>
    </tr>
  )
}

function Step3ColumnConfig() {
  const { datasourceId, selectedTables, setSearchColumns, setTableColumns, setFormColumns } = useWizardStore()
  const [columns, setColumns] = useState<ColumnInfo[]>([])
  const [loading, setLoading] = useState(false)
  
  // 获取当前选中的表（兼容单表模式）
  const selectedTable = selectedTables.length > 0 ? selectedTables[0] : null

  useEffect(() => {
    if (datasourceId && selectedTable) {
      loadColumns()
    } else {
      setColumns([])
    }
  }, [datasourceId, selectedTable])

  const loadColumns = async () => {
    if (!datasourceId || !selectedTable) return
    
    setLoading(true)
    try {
      const res = await getColumns(datasourceId, selectedTable)
      if (res.code === 0 && res.data) {
        // 转换为本地状态
        const columnInfos: ColumnInfo[] = res.data.map((col, index) => {
          const title = col.columnComment || col.columnName
          const formType = inferColumnType(col.columnName, col.columnType)
          const options = inferEnumOptions(col.columnName)
          
          return {
            ...col,
            key: col.columnName,
            title,
            formType,
            options: options || [],
            inSearch: false,
            inTable: true, // 默认显示在表格中
            inForm: col.columnKey !== 'PRI', // 主键默认不在表单中
            visible: true,
            order: index,
            width: undefined,
            fixed: false
          }
        })
        setColumns(columnInfos)
        
        // 自动设置表格列
        updateStoreFromColumns(columnInfos)
      } else {
        message.error(res.message || '加载列信息失败')
      }
    } catch (error) {
      message.error('加载列信息失败')
    } finally {
      setLoading(false)
    }
  }

  // 拖拽结束处理
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    
    if (over && active.id !== over.id) {
      setColumns((items) => {
        const oldIndex = items.findIndex(item => item.key === active.id)
        const newIndex = items.findIndex(item => item.key === over.id)
        
        const newItems = [...items]
        const [removed] = newItems.splice(oldIndex, 1)
        newItems.splice(newIndex, 0, removed)
        
        // 更新排序顺序
        const reorderedItems = newItems.map((item, idx) => ({
          ...item,
          order: idx
        }))
        
        // 更新 store
        updateStoreFromColumns(reorderedItems)
        
        return reorderedItems
      })
    }
  }

  // 更新单个列
  const handleUpdate = (updatedColumn: ColumnInfo) => {
    setColumns(prev => prev.map(col => 
      col.key === updatedColumn.key ? updatedColumn : col
    ))
    updateStoreFromColumns(columns.map(col => 
      col.key === updatedColumn.key ? updatedColumn : col
    ))
  }

  // 删除列
  const handleDelete = (key: string) => {
    setColumns(prev => {
      const filtered = prev.filter(col => col.key !== key)
      // 更新 store
      updateStoreFromColumns(filtered)
      return filtered
    })
  }

  // 从列状态更新 store
  const updateStoreFromColumns = (cols: ColumnInfo[]) => {
    // 计算 searchColumns
    const searchCols = cols
      .filter(col => col.inSearch)
      .sort((a, b) => a.order - b.order)
      .map(col => ({
        field: col.columnName,
        title: col.title,
        type: col.formType,
        visible: col.visible,
        position: ['search'] as ('search' | 'table' | 'form')[],
        order: col.order,
        width: col.width,
        fixed: col.fixed,
        options: col.options
      }))
    setSearchColumns(searchCols)

    // 计算 tableColumns
    const tableCols = cols
      .filter(col => col.inTable)
      .sort((a, b) => a.order - b.order)
      .map(col => ({
        field: col.columnName,
        title: col.title,
        type: col.formType,
        visible: col.visible,
        position: ['table'] as ('search' | 'table' | 'form')[],
        order: col.order,
        width: col.width,
        fixed: col.fixed,
        options: col.options
      }))
    setTableColumns(tableCols)

    // 计算 formColumns
    const formCols = cols
      .filter(col => col.inForm)
      .sort((a, b) => a.order - b.order)
      .map(col => ({
        field: col.columnName,
        title: col.title,
        type: col.formType,
        visible: col.visible,
        position: ['form'] as ('search' | 'table' | 'form')[],
        order: col.order,
        width: col.width,
        fixed: col.fixed,
        options: col.options
      }))
    setFormColumns(formCols)
  }

  // 统计信息
  const searchCount = columns.filter(c => c.inSearch).length
  const tableCount = columns.filter(c => c.inTable).length
  const formCount = columns.filter(c => c.inForm).length

  return (
    <div>
      <Card 
        title={`列配置 - 表: ${selectedTable}`}
        extra={
          <Space>
            <Text>搜索栏: <Tag color="blue">{searchCount}</Tag></Text>
            <Text>表格列: <Tag color="green">{tableCount}</Tag></Text>
            <Text>表单字段: <Tag color="orange">{formCount}</Tag></Text>
          </Space>
        }
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#fafafa' }}>
                <th style={{ width: 50, textAlign: 'center' }}>拖拽</th>
                <th style={{ width: 80, textAlign: 'center' }}>显示</th>
                <th style={{ width: 150 }}>字段名</th>
                <th style={{ width: 150 }}>标题</th>
                <th style={{ width: 120 }}>类型</th>
                <th style={{ width: 130 }}>表单组件</th>
                <th style={{ width: 100 }}>列宽</th>
                <th style={{ width: 100 }}>固定</th>
                <th style={{ minWidth: 150 }}>枚举选项</th>
                <th style={{ width: 60 }}>操作</th>
              </tr>
            </thead>
            <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={columns.map(c => c.key)} strategy={verticalListSortingStrategy}>
                <tbody>
                  {columns.map(column => (
                    <SortableColumnRow 
                      key={column.key} 
                      column={column} 
                      onUpdate={handleUpdate}
                      onDelete={handleDelete}
                    />
                  ))}
                </tbody>
              </SortableContext>
            </DndContext>
          </table>
        </div>
        
        {columns.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Text type="secondary">暂无列信息，请先选择数据源和表</Text>
          </div>
        )}
      </Card>
      
      <Card title="配置说明" style={{ marginTop: 16 }}>
        <Space direction="vertical">
          <Text type="secondary">
            • <strong>拖拽</strong>：拖动 ⋮⋮ 图标可以调整列的显示顺序
          </Text>
          <Text type="secondary">
            • <strong>显示</strong>：勾选后该列会在数据表格中显示
          </Text>
          <Text type="secondary">
            • <strong>标题</strong>：自定义表格中显示的列标题
          </Text>
          <Text type="secondary">
            • <strong>表单组件</strong>：根据字段名和类型自动识别，可手动调整
          </Text>
          <Text type="secondary">
            • <strong>列宽</strong>：设置表格列的宽度（像素），留空则自适应
          </Text>
          <Text type="secondary">
            • <strong>固定</strong>：设置列是否固定在左侧或右侧
          </Text>
          <Text type="secondary">
            • <strong>枚举选项</strong>：自动识别 status/deleted/gender/type 等字段，显示对应选项标签
          </Text>
        </Space>
      </Card>
    </div>
  )
}

export default Step3ColumnConfig
