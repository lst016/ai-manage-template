import { create } from 'zustand'

// 表格列配置
export interface ColumnConfig {
  title: string
  dataIndex: string
  dataType: 'input' | 'number' | 'date' | 'dateTime' | 'select' | 'textarea'
  width?: number
  render?: (value: any, record: any, index: number) => React.ReactNode
}

interface WizardState {
  step: 1 | 2 | 3 | 4 | 'complete'
  datasourceId: string | null
  selectedTable: string | null
  searchColumns: ColumnConfig[]
  tableColumns: ColumnConfig[]
  formColumns: ColumnConfig[]
  features: {
    create: boolean
    update: boolean
    delete: boolean
  }
}

interface WizardActions {
  setStep: (step: 1 | 2 | 3 | 4 | 'complete') => void
  setDatasourceId: (id: string | null) => void
  setSelectedTable: (table: string | null) => void
  setSearchColumns: (columns: ColumnConfig[]) => void
  setTableColumns: (columns: ColumnConfig[]) => void
  setFormColumns: (columns: ColumnConfig[]) => void
  setFeatures: (features: { create?: boolean; update?: boolean; delete?: boolean }) => void
  reset: () => void
}

const initialState: WizardState = {
  step: 1,
  datasourceId: null,
  selectedTable: null,
  searchColumns: [],
  tableColumns: [],
  formColumns: [],
  features: {
    create: true,
    update: true,
    delete: true
  }
}

export const useWizardStore = create<WizardState & WizardActions>((set) => ({
  ...initialState,

  setStep: (step) => set({ step }),

  setDatasourceId: (datasourceId) => set({ datasourceId }),

  setSelectedTable: (selectedTable) => set({ selectedTable }),

  setSearchColumns: (searchColumns) => set({ searchColumns }),

  setTableColumns: (tableColumns) => set({ tableColumns }),

  setFormColumns: (formColumns) => set({ formColumns }),

  setFeatures: (features) => set((state) => ({
    features: { ...state.features, ...features }
  })),

  reset: () => set(initialState)
}))
