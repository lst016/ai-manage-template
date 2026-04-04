import { useTranslation } from '@/hooks/useTranslation'
import { message } from 'antd'
import { useEffect, useMemo, useRef } from 'react'

import './diffEditor.scss'

/** 组件容器可配置的尺寸与样式 */
export interface DiffEditorAttrs {
  width?: string
  height?: string
  fontSize?: number
  style?: React.CSSProperties
  className?: string
}

/** 组件暴露给外部的改动统计 */
export interface DiffEditorStats {
  add: number
  mod: number
  del: number
  total: number
}

export interface BaseDiffEditorProps {
  /** [左侧内容, 右侧内容] */
  value?: [string, string]
  /** 任一侧内容变化时回调，参数为 [left, right] */
  onChange?: (value: [string, string]) => void
  /** 是否只读，默认 true：两侧均不可修改（不回写格式化结果） */
  readOnly?: boolean
  /** 左侧标题（如版本号），仅作展示；角标由 isLeftCurrentVersion 控制，不需在 title 里再写「当前版本」 */
  leftTitle?: string
  /** 左侧是否为当前版本，为 true 时显示绿色角标（i18n），左侧标题显示 leftTitle */
  isLeftCurrentVersion?: boolean
  /** 右侧标题 */
  rightTitle?: string
  /** 是否只看变动项（由外部受控，与外部「全部/查看变动项」切换联动） */
  showOnlyChanges?: boolean
  /** 改动统计变化时回调，由外部展示「几处新增、修改、删除」 */
  onStatsChange?: (stats: DiffEditorStats) => void
  attrs?: DiffEditorAttrs
}

const defaultAttrs: DiffEditorAttrs = {
  width: '100%',
  height: '400px',
  fontSize: 14,
  style: {},
  className: 'base-diff-editor',
}

/** 尝试格式化 JSON（2 空格缩进），解析失败则返回原文 */
function formatJson(text: string): string {
  const trimmed = text.trim()
  if (!trimmed) return text
  try {
    return JSON.stringify(JSON.parse(trimmed), null, 2)
  } catch {
    return text
  }
}

/** 规范化一行用于对比：去掉末尾逗号，避免 "bot": {} 与 "bot": {}, 被误判为不同 */
function normalizeLineForCompare(line: string): string {
  return line.replace(/,(\s*)$/, '$1')
}

/** 解析一行的 depth 与 key（结构行 key=null），对齐与统计共用 */
function getLineKey(line: string): { depth: number; key: string | null } {
  const spaces = line.match(/^\s*/)?.[0].length ?? 0
  const depth = Math.floor(spaces / 2)
  const trimmed = line.trim()
  if (!trimmed || trimmed === '{' || trimmed === '}' || trimmed === '},' || trimmed === '[' || trimmed === ']' || trimmed === '],') {
    return { depth, key: null }
  }
  const keyMatch = line.match(/^\s*"([^"]+)":/)
  return keyMatch ? { depth, key: keyMatch[1] } : { depth, key: null }
}

/**
 * 为每行计算 path（所在块路径，如 "rule/bus"），用于结构行匹配
 * 避免不同块的 }、] 被错误配对
 */
function getLinePaths(lines: string[]): string[] {
  const paths: string[] = []
  const stack: string[] = []
  for (const line of lines) {
    const trimmed = line.trim()
    const { key } = getLineKey(line)
    if (key && (trimmed.endsWith('{') || trimmed.endsWith('['))) {
      paths.push(stack.join('/'))
      stack.push(key)
    } else if (key) {
      paths.push(stack.join('/'))
    } else if (trimmed === '}' || trimmed === '},' || trimmed === ']' || trimmed === '],') {
      paths.push(stack.join('/'))
      if (stack.length > 0) stack.pop()
    } else {
      paths.push(stack.join('/'))
    }
  }
  return paths
}

/**
 * 从 startIndex 起算子树终点：若该行是开括号（{ 或 [），则找到同深度对应的闭括号行索引；否则返回 startIndex
 */
function getSubtreeEnd(lines: string[], startIndex: number): number {
  const { depth: d } = getLineKey(lines[startIndex]!)
  const trimmed = lines[startIndex]!.trim()
  if (!trimmed.endsWith('{') && !trimmed.endsWith('[')) return startIndex
  for (let k = startIndex + 1; k < lines.length; k++) {
    const { depth } = getLineKey(lines[k]!)
    const t = lines[k]!.trim()
    if (depth === d && (t === '}' || t === '},' || t === ']' || t === '],')) return k
  }
  return lines.length - 1
}

/**
 * 按 key 对齐：相同 key 同行（value 不同也只占一行、仅 value 标红）；仅 key 缺失时才在另一侧占位。
 * 父级不一致（同深度下 key 不同或 path 不同）时，整棵子树视为「整块新增」+「整块删除」。
 * 结构行按 (depth, path) 匹配，避免不同块括号错配。
 */
function alignByKey(leftText: string, rightText: string): { leftAligned: string[]; rightAligned: string[] } {
  const leftLines = leftText.split('\n')
  const rightLines = rightText.split('\n')
  const leftPaths = getLinePaths(leftLines)
  const rightPaths = getLinePaths(rightLines)

  const leftAligned: string[] = []
  const rightAligned: string[] = []
  let i = 0
  let j = 0

  /** 两行是否可视为同一逻辑行：key 行需 depth+key+path 一致，结构行需 depth+path 一致 */
  const match = (li: number, rj: number) => {
    const lk = getLineKey(leftLines[li]!)
    const rk = getLineKey(rightLines[rj]!)
    if (lk.key !== null && rk.key !== null)
      return lk.depth === rk.depth && lk.key === rk.key && (leftPaths[li] ?? '') === (rightPaths[rj] ?? '')
    if (lk.key === null && rk.key === null) return lk.depth === rk.depth && (leftPaths[li] ?? '') === (rightPaths[rj] ?? '')
    return false
  }

  /** 从 right 的 start 起找与 left[li] 匹配的行 */
  const findRight = (start: number, li: number) => {
    for (let k = start; k < rightLines.length; k++) {
      if (match(li, k)) return k
    }
    return -1
  }
  /** 从 left 的 start 起找与 right[rj] 匹配的行 */
  const findLeft = (start: number, rj: number) => {
    for (let k = start; k < leftLines.length; k++) {
      if (match(k, rj)) return k
    }
    return -1
  }

  /** 双指针遍历：能匹配则同行；父级不一致则整棵子树视为新增/删除；否则在另一侧补空行占位 */
  while (i < leftLines.length || j < rightLines.length) {
    if (i >= leftLines.length) {
      leftAligned.push('')
      rightAligned.push(rightLines[j]!)
      j++
      continue
    }
    if (j >= rightLines.length) {
      leftAligned.push(leftLines[i]!)
      rightAligned.push('')
      i++
      continue
    }
    if (match(i, j)) {
      leftAligned.push(leftLines[i]!)
      rightAligned.push(rightLines[j]!)
      i++
      j++
      continue
    }
    const lk = getLineKey(leftLines[i]!)
    const rk = getLineKey(rightLines[j]!)
    const sameDepth = lk.depth === rk.depth
    const leftPath = leftPaths[i] ?? ''
    const rightPath = rightPaths[j] ?? ''
    const parentInconsistent =
      sameDepth &&
      lk.key !== null &&
      rk.key !== null &&
      (lk.key !== rk.key || leftPath !== rightPath)
    // 当前两行未匹配，统一向前查找一次：右行在左的匹配位置、左行在右的匹配位置
    const jMatch = findRight(j, i)
    const iMatch = findLeft(i, j)
    if (parentInconsistent) {
      // 父级不一致：只输出一侧的整块。仅右侧有则出右块，否则左侧优先
      const leftEnd = getSubtreeEnd(leftLines, i)
      const rightEnd = getSubtreeEnd(rightLines, j)
      const rightOnlyOnRight = iMatch < 0
      if (rightOnlyOnRight) {
        for (let k = j; k <= rightEnd; k++) {
          leftAligned.push('')
          rightAligned.push(rightLines[k]!)
        }
        j = rightEnd + 1
      } else {
        for (let k = i; k <= leftEnd; k++) {
          leftAligned.push(leftLines[k]!)
          rightAligned.push('')
        }
        i = leftEnd + 1
      }
      continue
    }
    // 非父级不一致：按匹配距离决定先出哪一侧，只输出单行
    const outputRightFirst = jMatch >= 0 && (iMatch < 0 || jMatch - j <= iMatch - i)
    if (outputRightFirst) {
      leftAligned.push('')
      rightAligned.push(rightLines[j]!)
      j++
    } else {
      leftAligned.push(leftLines[i]!)
      rightAligned.push('')
      i++
    }
  }

  return { leftAligned, rightAligned }
}

/**
 * 解析 JSON 行中 value 的列范围 [start, end)
 * 支持 string、number、boolean、null、嵌套 {} []；仅 key: value 行有效，否则返回 null
 */
function getJsonValueColumnRange(line: string): { start: number; end: number } | null {
  const colonIndex = line.indexOf(':')
  if (colonIndex === -1) return null
  let i = colonIndex + 1
  while (i < line.length && /[\s]/.test(line[i])) i++
  if (i >= line.length) return null
  const valueStart = i
  const c = line[i]
  if (c === '"') {
    i++
    while (i < line.length) {
      if (line[i] === '\\') { i += 2; continue }
      if (line[i] === '"') { i++; break }
      i++
    }
  } else if (c === '{' || c === '[') {
    let depth = 1
    i++
    while (i < line.length && depth > 0) {
      const ch = line[i]
      if (ch === '"') {
        i++
        while (i < line.length && (line[i] !== '"' || line[i - 1] === '\\')) i++
        i++
        continue
      }
      if (ch === '{' || ch === '[') depth++
      else if (ch === '}' || ch === ']') depth--
      i++
    }
  } else if (/[-0-9]/.test(c)) {
    if (c === '-') i++
    while (i < line.length && /[0-9.eE+-]/.test(line[i])) i++
  } else if (line.slice(i).startsWith('true')) {
    i += 4
  } else if (line.slice(i).startsWith('false')) {
    i += 5
  } else if (line.slice(i).startsWith('null')) {
    i += 4
  } else {
    return null
  }
  return { start: valueStart, end: i }
}

/** 纯结构行（仅括号、逗号）不整行标红 */
function isStructuralOnlyLine(line: string): boolean {
  const t = line.trim()
  return /^[{}\[\],]+$/.test(t) && !/:/.test(line)
}

/** 将一行按 value 范围拆成 [前, value, 后]，用于仅高亮 value */
function splitLineByValue(line: string): { before: string; value: string; after: string } | null {
  const range = getJsonValueColumnRange(line)
  if (!range) return null
  return {
    before: line.slice(0, range.start),
    value: line.slice(range.start, range.end),
    after: line.slice(range.end),
  }
}

/** 列内段落：要么是一行内容，要么是连续占位合并成的一块（块内居中显示一个禁止图标） */
type LineSegment = {
  type: 'line'
  key: string
  line: string
  highlightMode: 'none' | 'whole' | 'value'
}
/** 连续占位块：count 为占位行数，渲染为一块并在块内居中显示图标 */
type PlaceholderBlockSegment = { type: 'placeholderBlock'; key: string; count: number }
type ColumnSegment = LineSegment | PlaceholderBlockSegment

/** 构建左列段落：左空右有 → 占位块；否则 → 内容行并计算 highlightMode */
function buildLeftSegments(
  leftFiltered: string[],
  rightFiltered: string[],
  visibleIndices: number[]
): ColumnSegment[] {
  const segments: ColumnSegment[] = []
  let i = 0
  while (i < leftFiltered.length) {
    const line = leftFiltered[i]!
    const rightLine = rightFiltered[i] ?? ''
    const leftEmpty = line.trim() === ''
    const rightEmpty = rightLine.trim() === ''
    if (leftEmpty && !rightEmpty) {
      const start = i
      let count = 0
      while (
        i < leftFiltered.length &&
        leftFiltered[i]!.trim() === '' &&
        (rightFiltered[i] ?? '').trim() !== ''
      ) {
        count++
        i++
      }
      segments.push({ type: 'placeholderBlock', key: `left-ph-${visibleIndices[start]}`, count })
    } else {
      const highlightMode: 'none' | 'whole' | 'value' =
        leftEmpty || rightEmpty
          ? rightEmpty
            ? 'whole'
            : 'none'
          : normalizeLineForCompare(line) !== normalizeLineForCompare(rightLine)
            ? 'value'
            : 'none'
      segments.push({ type: 'line', key: `left-${visibleIndices[i]}`, line, highlightMode })
      i++
    }
  }
  return segments
}

/** 构建右列段落：右空左有 → 占位块；否则 → 内容行并计算 highlightMode */
function buildRightSegments(
  leftFiltered: string[],
  rightFiltered: string[],
  visibleIndices: number[]
): ColumnSegment[] {
  const segments: ColumnSegment[] = []
  let i = 0
  while (i < rightFiltered.length) {
    const line = rightFiltered[i]!
    const leftLine = leftFiltered[i] ?? ''
    const leftEmpty = leftLine.trim() === ''
    const rightEmpty = line.trim() === ''
    if (rightEmpty && !leftEmpty) {
      const start = i
      let count = 0
      while (
        i < rightFiltered.length &&
        rightFiltered[i]!.trim() === '' &&
        (leftFiltered[i] ?? '').trim() !== ''
      ) {
        count++
        i++
      }
      segments.push({ type: 'placeholderBlock', key: `right-ph-${visibleIndices[start]}`, count })
    } else {
      const highlightMode: 'none' | 'whole' | 'value' =
        leftEmpty || rightEmpty
          ? leftEmpty
            ? 'whole'
            : 'none'
          : normalizeLineForCompare(leftLine) !== normalizeLineForCompare(line)
            ? 'value'
            : 'none'
      segments.push({ type: 'line', key: `right-${visibleIndices[i]}`, line, highlightMode })
      i++
    }
  }
  return segments
}

/** 占位块：多行合并为一块，块内垂直水平居中显示一个禁止图标；单行时图标小一些 */
function PlaceholderBlock({ count }: { count: number }) {
  const lineHeightEm = 1.5
  return (
    <div
      className="diff-line-placeholder-block"
      style={{ height: `${count * lineHeightEm}em` }}
      data-content=" "
    >
    </div>
  )
}

/**
 * 单行内容渲染：根据 highlightMode 决定样式
 * - none：无差异
 * - whole：整行标红（key 新增/删除或无法拆 value 的行）
 * - value：仅 value 部分标红（key 相同、value 不同）
 */
function DiffLine({
  line,
  highlightMode,
}: {
  line: string
  highlightMode: 'none' | 'whole' | 'value'
}) {
  if (highlightMode === 'none') {
    return (
      <div className="diff-line diff-line-same">
        <span className="diff-line-inner">{line || '\n'}</span>
      </div>
    )
  }
  if (highlightMode === 'whole') {
    return (
      <div className="diff-line diff-line-whole">
        <span className="diff-line-inner">{line || '\n'}</span>
      </div>
    )
  }
  // value 修改：仅 value 部分标红；若无法解析 value 或为纯结构行则退化为整行标红
  const parts = splitLineByValue(line)
  const structuralOnly = isStructuralOnlyLine(line)
  if (structuralOnly || !parts) {
    return (
      <div className="diff-line diff-line-whole">
        <span className="diff-line-inner">{line || '\n'}</span>
      </div>
    )
  }
  return (
    <div className="diff-line diff-line-value-only">
      <span className="diff-line-inner">
        {parts.before}
        <span className="diff-value">{parts.value}</span>
        {parts.after}
      </span>
    </div>
  )
}

/** 从对齐结果统计：左=新版本、右=旧版本；仅左侧有=新增，仅右侧有=删除，两侧都有但内容不同=修改 */
function computeStats(leftAligned: string[], rightAligned: string[]): { add: number; mod: number; del: number } {
  let add = 0
  let del = 0
  let mod = 0
  for (let i = 0; i < Math.max(leftAligned.length, rightAligned.length); i++) {
    const l = (leftAligned[i] ?? '').trim()
    const r = (rightAligned[i] ?? '').trim()
    if (l !== '' && r === '') add++   // 仅新版本有 → 新增
    else if (l === '' && r !== '') del++   // 仅旧版本有 → 删除
    else if (l !== '' && r !== '' && normalizeLineForCompare(leftAligned[i]!) !== normalizeLineForCompare(rightAligned[i]!)) mod++
  }
  return { add, mod, del }
}

/** 主组件：双栏 JSON 对比，支持只看变动、滚动联动、复制、统计回调 */
function BaseDiffEditor({
  value = ['', ''],
  onChange,
  readOnly = true,
  leftTitle = '当前版本',
  isLeftCurrentVersion,
  rightTitle = '对比版本',
  showOnlyChanges: showOnlyChangesProp,
  onStatsChange,
  attrs,
}: BaseDiffEditorProps) {
  const merged = { ...defaultAttrs, ...attrs }
  const [left, right] = value
  const showOnlyChanges = showOnlyChangesProp ?? false
  const lastFormattedRef = useRef<string>('')
  const leftScrollRef = useRef<HTMLDivElement>(null)
  const rightScrollRef = useRef<HTMLDivElement>(null)
  const leftContentRef = useRef<HTMLDivElement>(null)
  const rightContentRef = useRef<HTMLDivElement>(null)

  // 先格式化，再按 key 对齐（同 key 不同 value 只占一行；仅 key 缺失才占位）
  const { leftAligned, rightAligned } = useMemo(() => {
    const leftStr = formatJson(left ?? '')
    const rightStr = formatJson(right ?? '')
    return alignByKey(leftStr, rightStr)
  }, [left, right])

  const stats = useMemo(() => computeStats(leftAligned, rightAligned), [leftAligned, rightAligned])
  const totalChanges = stats.add + stats.mod + stats.del

  useEffect(() => {
    onStatsChange?.({ add: stats.add, mod: stats.mod, del: stats.del, total: totalChanges })
  }, [stats.add, stats.mod, stats.del, totalChanges, onStatsChange])

  /** 「只看变动项」时：先筛出变动行索引，再补全其父节点与闭合括号，保证结构完整 */
  const visibleIndices = useMemo(() => {
    if (!showOnlyChanges) return leftAligned.map((_, i) => i)
    const leftPaths = getLinePaths(leftAligned)
    const changeIndices = leftAligned
      .map((line, i) => {
        const rightLine = rightAligned[i] ?? ''
        const leftEmpty = line.trim() === ''
        const rightEmpty = rightLine.trim() === ''
        const isPlaceholder = (leftEmpty && !rightEmpty) || (!leftEmpty && rightEmpty)
        const isModified =
          !leftEmpty &&
          !rightEmpty &&
          normalizeLineForCompare(line) !== normalizeLineForCompare(rightLine)
        return isPlaceholder || isModified ? i : -1
      })
      .filter((i) => i >= 0)
    const expanded = new Set<number>(changeIndices)
    for (const i of changeIndices) {
      const path = leftPaths[i] ?? ''
      const segments = path.split('/').filter(Boolean)
      let prefix = ''
      for (const segment of segments) {
        const parentPath = prefix
        prefix = prefix ? `${prefix}/${segment}` : segment
        let best = -1
        for (let j = 0; j < i; j++) {
          const line = leftAligned[j]!
          const trimmed = line.trim()
          const { key } = getLineKey(line)
          if (key === segment && (trimmed.endsWith('{') || trimmed.endsWith('[')) && (leftPaths[j] ?? '') === parentPath) {
            best = j
          }
        }
        if (best >= 0) expanded.add(best)
      }
      if (i > 0) {
        const first = leftAligned[0]?.trim()
        if ((first === '{' || first === '[') && !expanded.has(0)) expanded.add(0)
      }
    }
    // 为已展示的每个「开门」行补上对应的闭合括号行，使括号完整
    const openingIndices = [...expanded].filter((j) => {
      const t = leftAligned[j]?.trim() ?? ''
      return t.endsWith('{') || t.endsWith('[')
    })
    for (const j of openingIndices) {
      const line = leftAligned[j]!
      const { key } = getLineKey(line)
      if (!key) continue
      const pathBefore = leftPaths[j] ?? ''
      const pathInside = pathBefore ? `${pathBefore}/${key}` : key
      let closeIdx = -1
      for (let k = j + 1; k < leftAligned.length; k++) {
        const pk = leftPaths[k] ?? ''
        const tk = leftAligned[k]?.trim() ?? ''
        if (pk === pathInside && (tk === '}' || tk === '},' || tk === ']' || tk === '],')) {
          closeIdx = k
        }
      }
      if (closeIdx >= 0) expanded.add(closeIdx)
    }
    if (expanded.has(0)) {
      const first = leftAligned[0]?.trim()
      if (first === '{' || first === '[') {
        const pathRoot = ''
        let closeIdx = -1
        for (let k = 1; k < leftAligned.length; k++) {
          const pk = leftPaths[k] ?? ''
          const tk = leftAligned[k]?.trim() ?? ''
          if (pk === pathRoot && (tk === '}' || tk === '},' || tk === ']' || tk === '],')) {
            closeIdx = k
          }
        }
        if (closeIdx >= 0) expanded.add(closeIdx)
      }
    }
    return [...expanded].sort((a, b) => a - b)
  }, [showOnlyChanges, leftAligned, rightAligned])

  const leftFiltered = showOnlyChanges ? visibleIndices.map((i) => leftAligned[i]) : leftAligned
  const rightFiltered = showOnlyChanges ? visibleIndices.map((i) => rightAligned[i]) : rightAligned

  /** 左/右列按「内容行 + 占位块」分段，用于渲染 DiffLine 与 PlaceholderBlock */
  const leftSegments = useMemo(
    () => buildLeftSegments(leftFiltered, rightFiltered, visibleIndices),
    [leftFiltered, rightFiltered, visibleIndices]
  )
  const rightSegments = useMemo(
    () => buildRightSegments(leftFiltered, rightFiltered, visibleIndices),
    [leftFiltered, rightFiltered, visibleIndices]
  )

  const currentVersionLabel = useTranslation('versionCompare.currentVersion')
  const copyJsonLabel = useTranslation('diffEditor.copyJson')
  const copySuccessMsg = useTranslation('diffEditor.copySuccess')
  const copyFailedMsg = useTranslation('diffEditor.copyFailed')

  /** 角标：仅由 isLeftCurrentVersion 控制，为 true 时显示 i18n 角标 + leftTitle（仅传版本号等文案即可） */
  const leftTitleDisplay =
    isLeftCurrentVersion === true
      ? { badge: currentVersionLabel, text: leftTitle }
      : { badge: null as null, text: leftTitle }

  /** 非只读时：内容变化则尝试格式化并回写；只读时不回写 */
  useEffect(() => {
    if (readOnly) return
    const formattedLeft = formatJson(left ?? '')
    const formattedRight = formatJson(right ?? '')
    const key = `${formattedLeft}|${formattedRight}`
    if (lastFormattedRef.current === key) return
    const currentKey = `${left ?? ''}|${right ?? ''}`
    if (key === currentKey) {
      lastFormattedRef.current = key
      return
    }
    lastFormattedRef.current = key
    if (formattedLeft !== (left ?? '') || formattedRight !== (right ?? '')) {
      onChange?.([formattedLeft, formattedRight])
    }
  }, [readOnly, left, right, onChange])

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

  /** 复制指定侧原始 JSON 到剪贴板 */
  const handleCopy = (side: 'left' | 'right') => {
    const text = side === 'left' ? (left ?? '') : (right ?? '')
    navigator.clipboard.writeText(text).then(
      () => message.success(copySuccessMsg),
      () => message.error(copyFailedMsg)
    )
  }

  return (
    <div
      className="base-diff-editor-wrap"
      data-readonly={readOnly || undefined}
      data-show-only-changes={showOnlyChanges || undefined}
    >
      <div
        className={`base-diff-editor ${merged.className || ''}`}
        style={{ width: merged.width, height: merged.height, fontSize: merged.fontSize, ...merged.style }}
      >
        {/* 左侧整体：标题固定，列垂直滚动，内容区水平滚动 */}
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
                {copyJsonLabel}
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
              seg.type === 'placeholderBlock' ? (
                <PlaceholderBlock key={seg.key} count={seg.count} />
              ) : (
                <DiffLine key={seg.key} line={seg.line} highlightMode={seg.highlightMode} />
              )
            )}
              </div>
            </div>
          </div>
        </div>
        {/* 中间间隔：整体分开左右两栏 */}
        <div className="diff-panel-divider" />
        {/* 右侧整体：标题固定，列垂直滚动，内容区水平滚动 */}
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
              {copyJsonLabel}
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
              seg.type === 'placeholderBlock' ? (
                <PlaceholderBlock key={seg.key} count={seg.count} />
              ) : (
                <DiffLine key={seg.key} line={seg.line} highlightMode={seg.highlightMode} />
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

export default BaseDiffEditor
