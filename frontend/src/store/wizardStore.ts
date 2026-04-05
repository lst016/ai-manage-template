import { create } from 'zustand'

// 列配置
export interface ColumnConfig {
  field: string
  title: string
  type: 'input' | 'select' | 'date' | 'dateRange' | 'number' | 'password' | 'image' | 'enum'
  visible: boolean
  position: ('search' | 'table' | 'form')[]
  order?: number          // 排序顺序
  width?: number          // 列宽
  fixed?: 'left' | 'right' | false  // 固定列
  // 枚举配置
  options?: { label: string; value: any; color?: string }[]  // select/enum 专用
  // 高级选项
  sortable?: boolean      // 是否可排序
  filterable?: boolean    // 是否可筛选
  ellipsis?: boolean      // 文字省略
}

// 表关联配置
export interface TableRelation {
  id?: number
  datasourceId?: number
  tableName: string
  relationType: string  // many2one / one2many / many2many
  foreignTable: string
  foreignKey: string
  primaryKey: string
  relationName: string
}

interface WizardState {
  // 当前步骤
  step: 1 | 2 | 3 | 4 | 'complete'
  
  // Step 1 - 数据源
  datasourceId: number | null
  datasourceName: string | null
  
  // Step 2 - 表选择（支持多表）
  selectedTables: string[]  // 多选模式
  tableRelations: TableRelation[]  // 表关联关系
  
  // Step 3 - 列配置（按表存储）
  searchColumns: ColumnConfig[]
  tableColumns: ColumnConfig[]
  formColumns: ColumnConfig[]
  
  // Step 4 - 功能配置
  pageName: string
  features: {
    create: boolean
    update: boolean
    delete: boolean
  }
  searchLayout: 'inline' | 'horizontal' | 'grid'
}

interface WizardActions {
  setStep: (step: 1 | 2 | 3 | 4 | 'complete') => void
  setDatasourceId: (id: number | null, name?: string | null) => void
  // 多表选择方法
  setSelectedTables: (tables: string[]) => void
  toggleTable: (tableName: string) => void
  // 表关联方法
  setTableRelations: (relations: TableRelation[]) => void
  addTableRelation: (relation: TableRelation) => void
  removeTableRelation: (index: number) => void
  updateTableRelation: (index: number, relation: TableRelation) => void
  // 列配置方法
  setSearchColumns: (columns: ColumnConfig[]) => void
  setTableColumns: (columns: ColumnConfig[]) => void
  setFormColumns: (columns: ColumnConfig[]) => void
  setPageName: (name: string) => void
  setFeatures: (features: { create?: boolean; update?: boolean; delete?: boolean }) => void
  setSearchLayout: (layout: 'inline' | 'horizontal' | 'grid') => void
  reset: () => void
}

const initialState: WizardState = {
  step: 1,
  datasourceId: null,
  datasourceName: null,
  selectedTables: [],
  tableRelations: [],
  searchColumns: [],
  tableColumns: [],
  formColumns: [],
  pageName: '',
  features: {
    create: true,
    update: true,
    delete: true
  },
  searchLayout: 'inline'
}

export const useWizardStore = create<WizardState & WizardActions>((set) => ({
  ...initialState,

  setStep: (step) => set({ step }),

  setDatasourceId: (datasourceId, datasourceName = null) => set({ datasourceId, datasourceName }),

  setSelectedTables: (selectedTables) => set({ selectedTables }),

  toggleTable: (tableName) => set((state) => {
    if (state.selectedTables.includes(tableName)) {
      return { selectedTables: state.selectedTables.filter(t => t !== tableName) }
    } else {
      return { selectedTables: [...state.selectedTables, tableName] }
    }
  }),

  setTableRelations: (tableRelations) => set({ tableRelations }),

  addTableRelation: (relation) => set((state) => ({
    tableRelations: [...state.tableRelations, relation]
  })),

  removeTableRelation: (index) => set((state) => ({
    tableRelations: state.tableRelations.filter((_, i) => i !== index)
  })),

  updateTableRelation: (index, relation) => set((state) => {
    const newRelations = [...state.tableRelations]
    newRelations[index] = relation
    return { tableRelations: newRelations }
  }),

  setSearchColumns: (searchColumns) => set({ searchColumns }),

  setTableColumns: (tableColumns) => set({ tableColumns }),

  setFormColumns: (formColumns) => set({ formColumns }),

  setPageName: (pageName) => set({ pageName }),

  setFeatures: (features) => set((state) => ({
    features: { ...state.features, ...features }
  })),

  setSearchLayout: (searchLayout) => set({ searchLayout }),

  reset: () => set(initialState)
}))
