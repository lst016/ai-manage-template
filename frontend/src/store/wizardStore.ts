import { create } from 'zustand'

// 列配置
export interface ColumnConfig {
  field: string
  title: string
  type: 'input' | 'select' | 'date' | 'dateRange' | 'number' | 'password' | 'textarea'
  visible: boolean
  position: ('search' | 'table' | 'form')[]
  options?: { label: string; value: any }[]
}

interface WizardState {
  // 当前步骤
  step: 1 | 2 | 3 | 4 | 'complete'
  
  // Step 1 - 数据源
  datasourceId: number | null
  datasourceName: string | null
  
  // Step 2 - 表选择
  selectedTable: string | null
  
  // Step 3 - 列配置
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
  setSelectedTable: (table: string | null) => void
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
  selectedTable: null,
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

  setSelectedTable: (selectedTable) => set({ selectedTable }),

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
