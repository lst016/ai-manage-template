import type { Form } from '@/types'

export interface BriefUserInfo {
  realName?: string
  avatarUrl?: string
  universalUserId?: string
  jobTitle?: string
}

export interface VersionRecord {
  id: number
  appId: string
  projectId: string
  recordNamespaceId: number
  recordKeyId: number
  versionData: Record<string, unknown>
  versionNum: string
  versionComment: string
  logDate: string
  operateId: string
  briefUserInfo?: BriefUserInfo
}

export interface ChangeDetailProps {
  requestPath: string
  params?: Record<string, unknown>
  columns: Form.BaseFormItemConfig[] | ((data: Record<string, unknown>) => Form.BaseFormItemConfig[])
  defaultLeftVersion?: string
  defaultRightVersion?: string
  processData?: Function
  codeMode?: 'json' | 'text'
  codeField?: string | null
  /** 回滚成功后的回调（如刷新列表），优先于内部刷新版本列表 */
  onRollbackSuccess?: () => void | Promise<void>
}
