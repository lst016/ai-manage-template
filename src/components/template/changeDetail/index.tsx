// @ts-nocheck
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { Select, Radio, Switch, Tag, Typography, Spin, Button, message } from 'antd'

import BaseDiffEditor, { type DiffEditorStats } from '@/components/logic/diffEditor'
import TextDiffViewer, { type TextDiffViewerStats } from '@/components/logic/textDiffViewer'
import { RollbackConfirmModal, type RollbackConfirmModalRef } from '@/components/logic'
import request from '@/request'
import type { ResultBean } from '@/types/global'
import { useTranslation } from '@/hooks/useTranslation'
import { useDateUtils } from '@/hooks/useDateUtils'

import type { Form as FormTypes } from '@/types'
import DiffListView, { computeListStats } from './DiffListView'
import type { ChangeDetailProps, VersionRecord } from '@/types/changeDetail'

import './changeDetail.scss'

export default function ChangeDetail({
                                       requestPath,
                                       params,
                                       columns: columnsProp,
                                       defaultLeftVersion,
                                       defaultRightVersion,
                                       processData,
                                       codeMode = 'text',
                                       codeField = null,
                                       onRollbackSuccess,
                                     }: ChangeDetailProps) {
  const t = (key: string, params?: Record<string, string | number>) => useTranslation(`versionCompare.${key}`, params)
  const tRef = useRef(t)
  tRef.current = t
  const dateUtils = useDateUtils()
  const [versionList, setVersionList] = useState<VersionRecord[]>([])
  const [leftVersion, setLeftVersion] = useState<string>('')
  const [rightVersion, setRightVersion] = useState<string>('')
  const [leftData, setLeftData] = useState<Record<string, unknown>>({})
  const [rightData, setRightData] = useState<Record<string, unknown>>({})
  const [viewMode, setViewMode] = useState<'list' | 'code'>('list')
  const [showOnlyChanges, setShowOnlyChanges] = useState(false)
  const [stats, setStats] = useState<DiffEditorStats>({ add: 0, mod: 0, del: 0, total: 0 })
  const [loading, setLoading] = useState({ main: true, left: false, right: false, rollback: false })
  const [rollbackCurrentData, setRollbackCurrentData] = useState<Record<string, unknown> | null>(null)
  const rollbackRef = useRef<RollbackConfirmModalRef>(null)

  const initVersionState = useCallback((list: VersionRecord[]) => {
    if (list.length < 1) return
    const versions = list.map((v) => v.versionNum)
    const first = list[0]!.versionNum
    const second = list[1]?.versionNum ?? first

    const hasLeft = defaultLeftVersion && versions.includes(defaultLeftVersion)
    const hasRight = defaultRightVersion && versions.includes(defaultRightVersion)

    setLeftVersion(hasLeft ? defaultLeftVersion : first)
    setRightVersion(hasRight ? defaultRightVersion : second)
  }, [defaultLeftVersion, defaultRightVersion])

  const fetchVersionList = useCallback(() => {
    setLoading(prev => ({ ...prev, main: true }))
    return request
      .post<VersionRecord[]>(`${requestPath}/versionList`, params ?? {})
      .then((data) => {
        if (!Array.isArray(data)) return
        setVersionList(data)
        initVersionState(data)
      })
      .catch((err) => {
        const msg = typeof err === 'string' ? err : err?.message ?? tRef.current('fetchVersionListFailed')
        message.error(msg)
      })
      .finally(() => setLoading(prev => ({ ...prev, main: false })))
  }, [requestPath, params, initVersionState])

  useEffect(() => {
    fetchVersionList()
  }, [fetchVersionList])

  const fetchVersionData = useCallback((version: string) => {
    return request
      .post<{ code?: string; message?: string; versionData?: Record<string, unknown> | null } | null>(`${requestPath}/versionData`, { ...params, version })
      .then((res) => {
        if (res == null) return null
        if (typeof res === 'object' && 'versionData' in res) return res.versionData ?? null
        return res as Record<string, unknown>
      })
  }, [requestPath, params])

  const normalizeVersionData = useCallback((data: Record<string, unknown> | string | null): Record<string, unknown> => {
    if (data == null) return {}
    if (typeof data === 'string') {
      try {
        return JSON.parse(data) as Record<string, unknown>
      } catch {
        return {}
      }
    }
    const v = data.versionData
    if (typeof v === 'string') {
      try {
        return JSON.parse(v) as Record<string, unknown>
      } catch {
        return {}
      }
    }
    if (v && typeof v === 'object') return v as Record<string, unknown>
    return {}
  }, [])

  const processDataRef = useRef(processData)
  processDataRef.current = processData

  const loadVersionData = useCallback((
      version: string,
      setData: typeof setLeftData,
      loadingKey: 'left' | 'right',
  ) => {
    let cancelled = false
    setLoading(prev => ({ ...prev, [loadingKey]: true }))
    fetchVersionData(version).then(
        (data) => {
          if (cancelled) return
          const normalized = normalizeVersionData(data ?? {})
          setData(processDataRef.current ? processDataRef.current(normalized) : normalized)
        },
        () => { if (!cancelled) setData({}) },
    ).finally(() => { if (!cancelled) setLoading(prev => ({ ...prev, [loadingKey]: false })) })
    return () => { cancelled = true }
  }, [fetchVersionData, normalizeVersionData])

  useEffect(() => {
    if (!leftVersion) return
    return loadVersionData(leftVersion, setLeftData, 'left')
  }, [leftVersion, loadVersionData])

  useEffect(() => {
    if (!rightVersion) return
    return loadVersionData(rightVersion, setRightData, 'right')
  }, [rightVersion, loadVersionData])

  useEffect(() => {
    setRollbackCurrentData(null)
  }, [leftVersion, rightVersion])
  

  const leftRecord = useMemo(
      () => versionList.find((v) => v.versionNum === leftVersion),
      [versionList, leftVersion],
  )
  const rightRecord = useMemo(
      () => versionList.find((v) => v.versionNum === rightVersion),
      [versionList, rightVersion],
  )
  const isLeftCurrentVersion = versionList.length > 0 && leftVersion === versionList[0]!.versionNum
  /** 当前版本数据（用于回滚弹框「回滚前」列）；回滚后 = 右侧选择的版本数据。当前版本未在左右选中时使用单独拉取的 rollbackCurrentData */
  const currentVersionData = useMemo(() => {
    const currentVer = versionList[0]?.versionNum
    if (!currentVer) return leftData
    if (leftVersion === currentVer) return leftData
    if (rightVersion === currentVer) return rightData
    return rollbackCurrentData ?? {}
  }, [versionList, leftVersion, rightVersion, leftData, rightData, rollbackCurrentData])

  const handleRollbackClick = useCallback(async () => {
    const currentVer = versionList[0]?.versionNum
    if (currentVer && leftVersion === currentVer && rightVersion === currentVer) {
      message.info(t('alreadyLatest'))
      return
    }
    if (currentVer && rightVersion === currentVer) {
      message.info(t('alreadyLatest'))
      return
    }
    const needFetchCurrent = currentVer && currentVer !== leftVersion && currentVer !== rightVersion
    if (needFetchCurrent) {
      setLoading((prev) => ({ ...prev, rollback: true }))
      try {
        const raw = await fetchVersionData(currentVer)
        const normalized =
          raw != null && typeof raw === 'object' && !('versionData' in raw)
            ? (raw as Record<string, unknown>)
            : normalizeVersionData((raw ?? null) as Record<string, unknown> | string | null)
        const processed = processDataRef.current ? processDataRef.current(normalized) : normalized
        setRollbackCurrentData(processed)
        setTimeout(() => rollbackRef.current?.open(), 0)
      } catch {
        message.error(t('fetchVersionListFailed'))
      } finally {
        setLoading((prev) => ({ ...prev, rollback: false }))
      }
    } else {
      rollbackRef.current?.open()
    }
  }, [versionList, leftVersion, rightVersion, fetchVersionData, normalizeVersionData, t])

  const columns = useMemo(() => {
    if (typeof columnsProp !== 'function') return columnsProp
    const data = Object.keys(leftData).length > 0 ? leftData : rightData
    if (Object.keys(data).length === 0) return []
    return columnsProp(data)
  }, [columnsProp, leftData, rightData])

  /** 与列表对比一致的字段展示名与顺序：path -> title（field）、path 顺序数组，供回滚弹框使用 */
  const { rollbackKeyLabelMap, rollbackFieldOrder } = useMemo(() => {
    const map: Record<string, string> = {}
    const order: string[] = []
    function collect(cols: FormTypes.BaseFormItemConfig[], parentPath = '') {
      for (const col of cols) {
        if (col.hide) continue
        const path = parentPath ? `${parentPath}.${col.field}` : col.field
        if (col.children?.length) collect(col.children, path)
        else {
          map[path] = `${col.title}（${col.field}）`
          order.push(path)
        }
      }
    }
    collect(columns)
    return { rollbackKeyLabelMap: map, rollbackFieldOrder: order }
  }, [columns])

  const listStats = useMemo(
      () => computeListStats(columns, leftData, rightData),
      [columns, leftData, rightData],
  )

  
  const displayStats = viewMode === 'list' ? listStats : stats

  const versionOptions = useMemo(
      () =>
          versionList.map((v) => ({
            value: v.versionNum,
            label: (
                <span>
            {v.versionNum}
                  {v.versionNum === versionList[0]?.versionNum && (
                      <Tag color="green" style={{ marginLeft: 8 }}>{t('currentVersion')}</Tag>
                  )}
          </span>
            ),
          })),
      [versionList],
  )

  const serializeData = useCallback((data: Record<string, unknown>) => {
    const fallback = () => JSON.stringify(data, null, 2)
    if (codeMode === 'text' && codeField) {
      const val = data[codeField]
      const str = val !== undefined && val !== null ? String(val) : ''
      return str || fallback()
    }
    return fallback()
  }, [codeMode, codeField])

  const diffEditorValue = useMemo<[string, string]>(
      () => [serializeData(leftData), serializeData(rightData)],
      [leftData, rightData, serializeData],
  )

  const handleStatsChange = useCallback((s: DiffEditorStats) => setStats(s), [])

  const contentLoading = loading.main || loading.left || loading.right

  return (
      <div className="change-detail">
        <Spin spinning={contentLoading} wrapperClassName="change-detail-spin">
          <div className="change-detail-version-section">
            <Typography.Title level={4} className="change-detail-section-title">
              {t('versionInfo')} - {params?.title ?? ''}
            </Typography.Title>
            <div className="change-detail-version-table">
              <div className="change-detail-version-row">
                <div className="change-detail-version-label">{t('version')}</div>
                <div className="change-detail-version-col">
                  <Select
                      value={leftVersion || undefined}
                      onChange={setLeftVersion}
                      placeholder={t('selectVersion')}
                      style={{ width: '100%' }}
                      loading={loading.main}
                      options={versionOptions}
                  />
                </div>
                <div className="change-detail-version-col">
                  <Select
                      value={rightVersion || undefined}
                      onChange={setRightVersion}
                      placeholder={t('selectVersion')}
                      style={{ width: '80%', marginRight: 8 }}
                      loading={loading.main}
                      options={versionOptions}
                  />
                  <Button color="danger" variant="solid" loading={loading.rollback} onClick={handleRollbackClick}>{t('rollbackVersion')}</Button>
                </div>
              </div>
              <div className="change-detail-version-row">
                <div className="change-detail-version-label">{t('time')}</div>
                <div className="change-detail-version-col">{leftRecord?.logDate ? dateUtils.formatDateTime(leftRecord.logDate) : '-'}</div>
                <div className="change-detail-version-col">{rightRecord?.logDate ? dateUtils.formatDateTime(rightRecord.logDate) : '-'}</div>
              </div>
              <div className="change-detail-version-row">
                <div className="change-detail-version-label">{t('operator')}</div>
                <div className="change-detail-version-col change-detail-version-col-operator">
                  {leftRecord?.briefUserInfo?.avatarUrl && (
                    <img src={leftRecord.briefUserInfo.avatarUrl} alt="" className="change-detail-operator-avatar" />
                  )}
                  <span>{leftRecord?.briefUserInfo?.realName || leftRecord?.briefUserInfo?.universalUserId || leftRecord?.operateId || '-'}</span>
                </div>
                <div className="change-detail-version-col change-detail-version-col-operator">
                  {rightRecord?.briefUserInfo?.avatarUrl && (
                    <img src={rightRecord.briefUserInfo.avatarUrl} alt="" className="change-detail-operator-avatar" />
                  )}
                  <span>{rightRecord?.briefUserInfo?.realName || rightRecord?.briefUserInfo?.universalUserId || rightRecord?.operateId || '-'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="change-detail-diff-section">
            <div className="change-detail-toolbar">
              <Typography.Title level={4} className="change-detail-section-title">
                {t('changeDetail')}
              </Typography.Title>
              <span className="change-detail-toolbar-stats">
            {t('totalChanges', { total: displayStats.total, add: displayStats.add, mod: displayStats.mod, del: displayStats.del })}
          </span>
              <div className="change-detail-toolbar-right">
            <span className="change-detail-toolbar-switch">
              <span className="change-detail-toolbar-switch-label">{t('onlyChanges')}</span>
              <Switch checked={showOnlyChanges} onChange={setShowOnlyChanges} />
            </span>
                <Radio.Group
                    value={viewMode}
                    onChange={(e) => setViewMode(e.target.value)}
                    optionType="button"
                    buttonStyle="solid"
                >
                  <Radio.Button value="list">{t('listMode')}</Radio.Button>
                  <Radio.Button value="code">{t('codeMode')}</Radio.Button>
                </Radio.Group>
              </div>
            </div>
            <div className={`change-detail-content ${viewMode === 'code' ? 'change-detail-content--code' : ''}`}>
              {viewMode === 'list' && (
                  <div className="change-detail-list-header">
                    <div className="change-detail-cell change-detail-cell-label">{t('version')}</div>
                    <div className="change-detail-cell change-detail-cell-left">
                      {isLeftCurrentVersion && <Tag color="green">{t('currentVersion')}</Tag>}
                      <span>{leftVersion || '-'}</span>
                    </div>
                    <div className="change-detail-cell change-detail-cell-right">
                      <span>{rightVersion || '-'}</span>
                    </div>
                  </div>
              )}
              {viewMode === 'list' && (
                  <DiffListView
                      columns={columns}
                      leftData={leftData}
                      rightData={rightData}
                      showOnlyChanges={showOnlyChanges}
                  />
              )}
              {viewMode === 'code' && (
                  <div className="change-detail-code-wrap">
                    {codeMode === 'text' ? (
                        <TextDiffViewer
                            key={`text-diff-${leftVersion}-${rightVersion}`}
                            changed={diffEditorValue[0]}
                            original={diffEditorValue[1]}
                            leftTitle={leftVersion}
                            isLeftCurrentVersion={isLeftCurrentVersion}
                            rightTitle={rightVersion}
                            showOnlyChanges={showOnlyChanges}
                            onStatsChange={handleStatsChange as (s: TextDiffViewerStats) => void}
                        />
                    ) : (
                        <BaseDiffEditor
                            key={`json-diff-${leftVersion}-${rightVersion}`}
                            value={diffEditorValue}
                            readOnly
                            leftTitle={leftVersion}
                            isLeftCurrentVersion={isLeftCurrentVersion}
                            rightTitle={rightVersion}
                            showOnlyChanges={showOnlyChanges}
                            onStatsChange={handleStatsChange}
                        />
                    )}
                  </div>
              )}
            </div>
          </div>
        </Spin>
        <RollbackConfirmModal
            ref={rollbackRef}
            afterRollback={rightData}
            beforeRollback={currentVersionData}
            keyLabelMap={rollbackKeyLabelMap}
            fieldOrder={rollbackFieldOrder}
            onConfirm={async () => {
              try {
                const res = (await request.post(`${requestPath}/rollback`, { ...params, version: rightVersion }, { returnFullResponse: true } as Record<string, unknown>)) as ResultBean<unknown>
                const isSuccess = res?.code === 0 || res?.code === '0'
                if (isSuccess) {
                  message.success(t('rollbackSuccess'))
                  setTimeout(async () => {
                    await fetchVersionList()
                    await onRollbackSuccess?.()
                  }, 800)
                } else {
                  message.error(res?.message ?? '请求失败')
                }
              } catch {
                message.error(t('fetchVersionListFailed'))
              }
            }}
        />
      </div>
  )
}
