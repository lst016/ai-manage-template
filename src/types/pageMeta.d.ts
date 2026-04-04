type PageI18nMap = Record<string, Record<string, string>>

export interface DefinePageMetaInput {
  path: string
  title: string
  icon?: React.ReactNode
  isMenu?: boolean
  permission?: string
  parent?: string
  params?: Record<string, 'string' | 'number' | 'boolean'>
  hidden?: boolean
  multiOpen?: boolean
  i18n?: PageI18nMap
}

export interface PageMeta {
  path: string
  title: string
  icon?: React.ReactNode
  isMenu?: boolean
  permission?: string
  parent?: string
  params?: Record<string, 'string' | 'number' | 'boolean'>
  hidden?: boolean
  multiOpen?: boolean
}

export interface PageTreeNode extends PageMeta {
  children: PageTreeNode[]
}

export interface PageModule {
  meta: PageMeta
  component: React.ComponentType<any>
}
