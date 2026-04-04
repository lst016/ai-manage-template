import { useTranslation } from '@/hooks/useTranslation'
import { message } from 'antd'
import { useEffect, useMemo, useRef } from 'react'

import { diffLines, getDiffStats, type DiffRowType } from './diffLines'
import type { DiffRow } from './diffLines'
import { diffWords, type WordSegmentNew, type WordSegmentOld } from './diffWords'
import './textDiffViewer.scss'

/** 与 JSON 对比器一致的统计：左=新版，仅左有=新增，仅右有=删除，两侧都有但不同=修改 */
export interface TextDiffViewerStats {
  add: number
  mod: number
  del: number
  total: number
}

export interface TextDiffViewerProps {
  /** 旧版/对比版（右侧） */
  original: string
  /** 新版/当前版本（左侧） */
  changed: string
  /** 左侧标题（如版本号），仅作展示；角标由 isLeftCurrentVersion 控制，不需在 title 里再写「当前版本」 */
  leftTitle?: string
  /** 左侧是否为当前版本，为 true 时显示绿色角标（i18n），左侧标题显示 leftTitle */
  isLeftCurrentVersion?: boolean
  /** 右侧标题 */
  rightTitle?: string
  /** 是否只看变动项（隐藏无差异行） */
  showOnlyChanges?: boolean
  /** 改动统计变化时回调 */
  onStatsChange?: (stats: TextDiffViewerStats) => void
  /** 容器样式 */
  style?: React.CSSProperties
  className?: string
}

/** 与 JSON 对比器一致：多行合并为一块，块内居中一个禁止图标；单行时图标小一些 */
function PlaceholderBlock({ count }: { count: number }) {
  const lineHeightEm = 1.5
  return (
    <div
      className="diff-line-placeholder-block text-diff-placeholder-with-num"
      style={{ height: `${count * lineHeightEm}em` }}
      data-content=" "
    >
      <span className="text-diff-line-num" />
      <span className="text-diff-placeholder-cell">
      </span>
    </div>
  )
}

type LeftSegment =
  | { type: 'line'; key: string; lineNum: string; content: string; rowType: DiffRowType; wordSegments?: WordSegmentNew[] }
  | { type: 'placeholder'; key: string; count: number }
type RightSegment =
  | { type: 'line'; key: string; lineNum: string; content: string; rowType: DiffRowType; wordSegments?: WordSegmentOld[] }
  | { type: 'placeholder'; key: string; count: number }

/** 左列段落：连续 deleted 合并为一块占位，其余为内容行 */
function buildLeftSegments(visibleRows: DiffRow[]): LeftSegment[] {
  const segments: LeftSegment[] = []
  let lineNum = 0
  let i = 0
  while (i < visibleRows.length) {
    const row = visibleRows[i]!
    if (row.type === 'deleted') {
      const start = i
      let count = 0
      while (i < visibleRows.length && visibleRows[i]!.type === 'deleted') {
        count++
        i++
      }
      segments.push({ type: 'placeholder', key: `left-ph-${start}`, count })
    } else {
      lineNum++
      const wordSegments = row.type === 'modified' ? diffWords(row.leftLine, row.rightLine).newSegments : undefined
      segments.push({
        type: 'line',
        key: `left-${i}`,
        lineNum: lineNum.toString(),
        content: row.rightLine,
        rowType: row.type,
        wordSegments,
      })
      i++
    }
  }
  return segments
}

/** 右列段落：连续 added 合并为一块占位，其余为内容行 */
function buildRightSegments(visibleRows: DiffRow[]): RightSegment[] {
  const segments: RightSegment[] = []
  let lineNum = 0
  let i = 0
  while (i < visibleRows.length) {
    const row = visibleRows[i]!
    if (row.type === 'added') {
      const start = i
      let count = 0
      while (i < visibleRows.length && visibleRows[i]!.type === 'added') {
        count++
        i++
      }
      segments.push({ type: 'placeholder', key: `right-ph-${start}`, count })
    } else {
      lineNum++
      const wordSegments = row.type === 'modified' ? diffWords(row.leftLine, row.rightLine).oldSegments : undefined
      segments.push({
        type: 'line',
        key: `right-${i}`,
        lineNum: lineNum.toString(),
        content: row.leftLine,
        rowType: row.type,
        wordSegments,
      })
      i++
    }
  }
  return segments
}

/**
 * 单行渲染：使用与 BaseDiffEditor 相同的类名
 * 当 rowType 为 modified 且传入 wordSegments 时，对变更的 word 做高亮
 * - diff-line-same：无差异
 * - diff-line-whole：左栏=新增(绿)，右栏=删除(红)
 * - diff-line-value-only：同行修改(蓝)
 */
function DiffLine({
  lineNum,
  content,
  rowType,
  wordSegments,
}: {
  lineNum: string
  content: string
  rowType: DiffRowType
  wordSegments?: WordSegmentNew[] | WordSegmentOld[]
}) {
  const lineClass =
    rowType === 'equal'
      ? 'diff-line-same'
      : rowType === 'added'
        ? 'diff-line-whole'
        : rowType === 'deleted'
          ? 'diff-line-whole'
          : 'diff-line-value-only'

  const inner =
    rowType === 'modified' && wordSegments && wordSegments.length > 0 ? (
      <span className="diff-line-inner">
        {wordSegments.map((seg, k) =>
          seg.type === 'same' ? (
            <span key={k}>{seg.text}</span>
          ) : (
            <span key={k} className="text-diff-word-changed">
              {seg.text}
            </span>
          )
        )}
      </span>
    ) : (
      <span className="diff-line-inner">{content || '\n'}</span>
    )

  return (
    <div className={`diff-line ${lineClass}`}>
      <span className="text-diff-line-num">{lineNum}</span>
      {inner}
    </div>
  )
}

export function TextDiffViewer({
  original,
  changed,
  leftTitle = '当前版本',
  isLeftCurrentVersion,
  rightTitle = '对比版本',
  showOnlyChanges = false,
  onStatsChange,
  style,
  className = '',
}: TextDiffViewerProps) {
  const rows = useMemo(() => diffLines(original, changed), [original, changed])
  const stats = useMemo(() => {
    const { add, del, mod } = getDiffStats(rows)
    return { add, mod, del, total: add + mod + del }
  }, [rows])
  const visibleRows = useMemo(
    () => (showOnlyChanges ? rows.filter((r) => r.type !== 'equal') : rows),
    [rows, showOnlyChanges]
  )
  const leftSegments = useMemo(() => buildLeftSegments(visibleRows), [visibleRows])
  const rightSegments = useMemo(() => buildRightSegments(visibleRows), [visibleRows])
  const leftScrollRef = useRef<HTMLDivElement>(null)
  const rightScrollRef = useRef<HTMLDivElement>(null)
  const leftContentRef = useRef<HTMLDivElement>(null)
  const rightContentRef = useRef<HTMLDivElement>(null)

  const currentVersionLabel = useTranslation('versionCompare.currentVersion')
  const copyLabel = useTranslation('textDiffViewer.copy')
  const copySuccessMsg = useTranslation('textDiffViewer.copySuccess')
  const copyFailedMsg = useTranslation('textDiffViewer.copyFailed')

  useEffect(() => {
    onStatsChange?.(stats)
  }, [stats.add, stats.mod, stats.del, stats.total, onStatsChange])

  /** 左右面板垂直滚动联动（列容器） */
  const handleSyncScrollVertical = (source: 'left' | 'right') => {
    const leftCol = leftScrollRef.current
    const rightCol = rightScrollRef.current
    if (!leftCol || !rightCol) return
    if (source === 'left') rightCol.scrollTop = leftCol.scrollTop
    else leftCol.scrollTop = rightCol.scrollTop
  }

  /** 左右面板水平滚动联动（内容区，顶部不随水平滚动） */
  const handleSyncScrollHorizontal = (source: 'left' | 'right') => {
    const leftContent = leftContentRef.current
    const rightContent = rightContentRef.current
    if (!leftContent || !rightContent) return
    if (source === 'left') rightContent.scrollLeft = leftContent.scrollLeft
    else leftContent.scrollLeft = rightContent.scrollLeft
  }

  const handleCopy = (side: 'left' | 'right') => {
    const text = side === 'left' ? changed : original
    navigator.clipboard.writeText(text).then(
      () => message.success(copySuccessMsg),
      () => message.error(copyFailedMsg)
    )
  }

  /** 角标：仅由 isLeftCurrentVersion 控制，为 true 时显示 i18n 角标 + leftTitle（仅传版本号等文案即可） */
  const leftTitleDisplay =
    isLeftCurrentVersion === true
      ? { badge: currentVersionLabel, text: leftTitle }
      : { badge: null as null, text: leftTitle }

  return (
    <div
      className={`base-diff-editor-wrap text-diff-viewer-wrap ${className}`}
      style={style}
      data-show-only-changes={showOnlyChanges || undefined}
      data-text-diff
    >
      <div className="base-diff-editor">
        <div
          ref={leftScrollRef}
          className="diff-editor-column diff-editor-column-left"
          onScroll={() => handleSyncScrollVertical('left')}
        >
          <div className="base-diff-editor-header base-diff-editor-header-left">
            <div className="base-diff-editor-header-title-wrap">
              {leftTitleDisplay.badge && (
                <span className="version-badge">{leftTitleDisplay.badge}</span>
              )}
              <span>{leftTitleDisplay.text}</span>
            </div>
            <div className="base-diff-editor-header-actions">
              <button type="button" className="diff-editor-copy-btn" onClick={() => handleCopy('left')}>
                {copyLabel}
              </button>
            </div>
          </div>
          <div
            ref={leftContentRef}
            className="diff-editor-content-scroll"
            onScroll={() => handleSyncScrollHorizontal('left')}
          >
            <div className="diff-panel diff-panel-left">
              <div className="diff-lines">
                {leftSegments.map((seg) =>
                seg.type === 'placeholder' ? (
                  <PlaceholderBlock key={seg.key} count={seg.count} />
                ) : (
                  <DiffLine
                    key={seg.key}
                    lineNum={seg.lineNum}
                    content={seg.content}
                    rowType={seg.rowType}
                    wordSegments={seg.wordSegments}
                  />
                )
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="diff-panel-divider" />
        <div
          ref={rightScrollRef}
          className="diff-editor-column diff-editor-column-right"
          onScroll={() => handleSyncScrollVertical('right')}
        >
          <div className="base-diff-editor-header base-diff-editor-header-right">
            <span className="base-diff-editor-header-title-wrap">
              <span>{rightTitle}</span>
            </span>
            <button type="button" className="diff-editor-copy-btn" onClick={() => handleCopy('right')}>
              {copyLabel}
            </button>
          </div>
          <div
            ref={rightContentRef}
            className="diff-editor-content-scroll"
            onScroll={() => handleSyncScrollHorizontal('right')}
          >
            <div className="diff-panel diff-panel-right">
              <div className="diff-lines">
                {rightSegments.map((seg) =>
                seg.type === 'placeholder' ? (
                  <PlaceholderBlock key={seg.key} count={seg.count} />
                ) : (
                  <DiffLine
                    key={seg.key}
                    lineNum={seg.lineNum}
                    content={seg.content}
                    rowType={seg.rowType}
                    wordSegments={seg.wordSegments}
                  />
                )
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TextDiffViewer
