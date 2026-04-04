# BaseDiffEditor

双栏 JSON 对比组件，支持按 key 对齐、变更高亮、只看变动项（含父节点与闭合括号），并将改动统计暴露给外部。

## 功能特性

- **按 key 对齐**：相同 key 不同 value 时同一行并排显示（仅 value 标红）；仅 key 在一侧缺失时另一侧占位、有内容侧整行标红。
- **结构行按 path 匹配**：括号 `}` 等按所在块 path 匹配，避免不同块错位（如 `exp` 不会被误标）。
- **高亮规则**：
  - **key 新增/删除**：占位侧空白行，有内容侧整行浅红底 + 整行红字。
  - **value 修改**：整行浅红底，仅 value 部分红字。
- **只看变动项**：由外部通过 `showOnlyChanges` 控制；展示变更行 + 父级开门行 + 对应闭合括号，使片段与括号完整可读。
- **统计暴露**：通过 `onStatsChange` 回调输出 `{ add, mod, del, total }`（左=新版本，右=旧版本：新增=仅左侧有，删除=仅右侧有，修改=两侧都有但内容不同）。

## 使用方式

组件**只渲染对比区域**（双栏标题 + 复制 json + 双栏内容）。顶部统计、只看变动项开关、底部返回等由外部自行布局并传入相应 props。

```tsx
import { BaseDiffEditor, type DiffEditorStats } from '@/components/logic'
import { useState } from 'react'

const [value, setValue] = useState<[string, string]>(['{}', '{}'])
const [stats, setStats] = useState<DiffEditorStats>({ add: 0, mod: 0, del: 0, total: 0 })
const [showOnlyChanges, setShowOnlyChanges] = useState(false)

// 外部：顶部统计 + 只看变动项
<div className="base-diff-editor-topbar">
  <span>改动详情 共{stats.total}项改动, {stats.add}个新增, {stats.mod}个修改, {stats.del}个删除</span>
  <Switch checked={showOnlyChanges} onChange={setShowOnlyChanges} />
</div>

// 组件：对比区域
<BaseDiffEditor
  value={value}
  onChange={setValue}
  leftTitle="当前版本 1.1.0"
  rightTitle="1.0.0"
  showOnlyChanges={showOnlyChanges}
  onStatsChange={setStats}
/>
```

## API

### BaseDiffEditorProps

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| value | `[string, string]` | `['', '']` | 左侧、右侧内容（一般为 JSON 字符串） |
| onChange | `(value: [string, string]) => void` | - | 任一侧内容变化时回调 |
| readOnly | `boolean` | `true` | 是否只读（不回写格式化结果） |
| leftTitle | `string` | `'当前版本'` | 左侧标题；以「当前版本」开头时会渲染绿色角标 + 版本号 |
| rightTitle | `string` | `'对比版本'` | 右侧标题 |
| showOnlyChanges | `boolean` | `false` | 是否只看变动项（由外部受控） |
| onStatsChange | `(stats: DiffEditorStats) => void` | - | 改动统计变化时回调 |
| attrs | `DiffEditorAttrs` | - | 对比区域样式（宽高、字号等） |

### DiffEditorStats

| 字段 | 类型 | 说明 |
|------|------|------|
| add | number | 新增（仅左侧/新版本有） |
| mod | number | 修改（两侧都有但内容不同） |
| del | number | 删除（仅右侧/旧版本有） |
| total | number | 总变更数 add + mod + del |

### DiffEditorAttrs

| 属性 | 类型 | 默认值 |
|------|------|--------|
| width | string | `'100%'` |
| height | string | `'400px'` |
| fontSize | number | 14 |
| style | React.CSSProperties | - |
| className | string | `'base-diff-editor'` |

## 样式

- 组件仅引入自身样式：`diffEditor.scss`（Sass），只包含对比区域相关类名。
- 顶部栏、底部返回、列表/代码模式等**外部样式**由使用方自行编写或引入，示例页在 `src/pages/system/diffEditorDemo/` 中引入 `diffEditorDemo.scss` 作为参考。

### 组件内样式类名

- `base-diff-editor-wrap`：整体包裹
- `base-diff-editor`：双栏对比主体（flex 横排：左栏 | 间隔 | 右栏）
- `diff-editor-column`：左/右整栏（标题 + 内容为一个整体）
- `diff-panel-divider`：中间间隔
- `base-diff-editor-header`、`diff-panel`、`diff-lines`、`diff-line*` 等

### 外部可复用类名（需自行写样式或参考 demo）

- `base-diff-editor-topbar`、`base-diff-editor-topbar-stats`、`base-diff-editor-topbar-toggle`
- `base-diff-editor-segmented`、`base-diff-editor-segmented-btn`
- `base-diff-editor-footer`、`base-diff-editor-return-btn`

示例页：`src/pages/system/diffEditorDemo/index.tsx`。
