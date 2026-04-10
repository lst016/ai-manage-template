import request from '@/request'

// ==================== Types ====================
export interface DataCatalogTable {
  id?: number
  catalogKey: string
  databaseName: string
  schemaName?: string
  tableName: string
  tableAlias?: string
  description?: string
  tableType?: string
  rowCount?: number
  sizeBytes?: number
  storageFormat?: string
  ownerId?: number
  ownerName?: string
  department?: string
  classification?: string
  tags?: string
  qualityScore?: number
  lastAnalyzedAt?: string
  isActive?: boolean
  userId?: number
  createdAt?: string
  updatedAt?: string
}

export interface DataCatalogField {
  id?: number
  tableId: number
  fieldName: string
  fieldAlias?: string
  description?: string
  dataType: string
  isNullable?: boolean
  isPrimaryKey?: boolean
  isForeignKey?: boolean
  isPartitionKey?: boolean
  isIndexed?: boolean
  defaultValue?: string
  characterMaximumLength?: number
  numericPrecision?: number
  numericScale?: number
  sampleValues?: string
  nullPercentage?: number
  cardinality?: number
  qualityScore?: number
  businessTerms?: string
  isSensitive?: boolean
  sensitivityLevel?: string
  userId?: number
  createdAt?: string
  updatedAt?: string
}

export interface BusinessTerm {
  id?: number
  termKey: string
  termName: string
  termAliases?: string
  definition?: string
  businessDefinition?: string
  category?: string
  department?: string
  ownerId?: number
  ownerName?: string
  formula?: string
  examples?: string
  relatedTerms?: string
  status?: string
  usageCount?: number
  userId?: number
  createdAt?: string
  updatedAt?: string
}

export interface DataLineageV2 {
  id?: number
  lineageKey: string
  sourceTableId?: number
  sourceFieldId?: number
  sourceCatalogKey?: string
  targetTableId?: number
  targetFieldId?: number
  targetCatalogKey?: string
  transformType?: string
  transformLogic?: string
  sqlExpression?: string
  jobName?: string
  schedule?: string
  isActive?: boolean
  confidenceLevel?: string
  lastVerifiedAt?: string
  userId?: number
  createdAt?: string
  updatedAt?: string
}

export interface DataQualityRule {
  id?: number
  ruleKey: string
  tableId?: number
  fieldId?: number
  ruleType: string
  ruleName: string
  description?: string
  checkQuery: string
  thresholdMin?: number
  thresholdMax?: number
  errorValues?: string
  dimension?: string
  severity?: string
  schedule?: string
  lastCheckAt?: string
  lastStatus?: string
  lastScore?: number
  userId?: number
  createdAt?: string
  updatedAt?: string
}

export interface DataQualityResult {
  id?: number
  ruleId: number
  checkAt: string
  status: 'PASS' | 'FAIL' | 'WARN'
  score?: number
  totalCount?: number
  passCount?: number
  failCount?: number
  failPercentage?: number
  errorMessage?: string
  executionTimeMs?: number
  userId?: number
  createdAt?: string
}

// ==================== Table API ====================
export const getAllTables = () => request.get<DataCatalogTable[]>('/data-catalog/tables')

export const getTableById = (id: number) =>
  request.get<DataCatalogTable>(`/data-catalog/tables/${id}`)

export const getTableByKey = (catalogKey: string) =>
  request.get<DataCatalogTable>(`/data-catalog/tables/key/${catalogKey}`)

export const createTable = (data: Partial<DataCatalogTable>) =>
  request.post<DataCatalogTable>('/data-catalog/tables', data)

export const updateTable = (id: number, data: Partial<DataCatalogTable>) =>
  request.put<DataCatalogTable>(`/data-catalog/tables/${id}`, data)

export const deleteTable = (id: number) => request.delete(`/data-catalog/tables/${id}`)

export const getTableStats = (id: number) =>
  request.get<Record<string, unknown>>(`/data-catalog/tables/${id}/stats`)

// ==================== Field API ====================
export const getFields = (tableId: number) =>
  request.get<DataCatalogField[]>(`/data-catalog/tables/${tableId}/fields`)

export const addField = (tableId: number, data: Partial<DataCatalogField>) =>
  request.post<DataCatalogField>(`/data-catalog/tables/${tableId}/fields`, data)

export const updateField = (fieldId: number, data: Partial<DataCatalogField>) =>
  request.put<DataCatalogField>(`/data-catalog/fields/${fieldId}`, data)

export const deleteField = (fieldId: number) => request.delete(`/data-catalog/fields/${fieldId}`)

// ==================== Business Term API ====================
export const getAllTerms = () => request.get<BusinessTerm[]>('/data-catalog/terms')

export const getTermByKey = (termKey: string) =>
  request.get<BusinessTerm>(`/data-catalog/terms/key/${termKey}`)

export const searchTerms = (keyword: string) =>
  request.get<BusinessTerm[]>(`/data-catalog/terms/search?keyword=${encodeURIComponent(keyword)}`)

export const createTerm = (data: Partial<BusinessTerm>) =>
  request.post<BusinessTerm>('/data-catalog/terms', data)

export const deleteTerm = (id: number) => request.delete(`/data-catalog/terms/${id}`)

// ==================== Lineage API ====================
export const getLineage = (tableId: number) =>
  request.get<{ upstream: DataLineageV2[]; downstream: DataLineageV2[]; upstreamCount: number; downstreamCount: number }>(
    `/data-catalog/tables/${tableId}/lineage`
  )

export const createLineage = (data: Partial<DataLineageV2>) =>
  request.post<DataLineageV2>('/data-catalog/lineage', data)

export const deleteLineage = (id: number) => request.delete(`/data-catalog/lineage/${id}`)

// ==================== Data Quality API ====================
export const getAllQualityRules = () => request.get<DataQualityRule[]>('/data-catalog/quality/rules')

export const getQualityRuleById = (id: number) =>
  request.get<DataQualityRule>(`/data-catalog/quality/rules/${id}`)

export const createQualityRule = (data: Partial<DataQualityRule>) =>
  request.post<DataQualityRule>('/data-catalog/quality/rules', data)

export const executeQualityCheck = (ruleId: number, userId?: number) =>
  request.post<DataQualityResult>(`/data-catalog/quality/rules/${ruleId}/execute`, { userId })

export const executeBatchChecks = (ruleIds: number[], userId?: number) =>
  request.post<DataQualityResult[]>('/data-catalog/quality/rules/execute-batch', { ruleIds, userId })

export const getQualityDashboard = () =>
  request.get<Record<string, unknown>>('/data-catalog/quality/dashboard')

export const getQualityResults = (limit = 20) =>
  request.get<DataQualityResult[]>(`/data-catalog/quality/results?limit=${limit}`)
