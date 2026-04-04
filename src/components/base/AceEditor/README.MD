# AceEditor 代码编辑器

基于 `react-ace` 封装的代码编辑器组件，支持在表单中作为自定义表单项或单独使用。

## 功能

- **多语言高亮**：SQL、JavaScript、XML、Java、Markdown、JSON、C#、C++、Python 等
- **主题**：GitHub、GitHub Dark、Monokai
- **编辑能力**：基础/实时代码补全、代码片段、语法高亮
- **可配置**：只读、行号、当前行高亮、宽高、字体大小等

## 基本用法

```tsx
import BaseAceEditor from '@/components/base/AceEditor'

// 受控
<BaseAceEditor
  value={code}
  onChange={(v) => setCode(v ?? '')}
  attrs={{
    mode: 'sql',
    theme: 'github',
    height: '300px',
    showLineNumbers: true,
  }}
/>

// 只读展示
<BaseAceEditor
  value={code}
  attrs={{ readonly: true, theme: 'monokai' }}
/>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `value` | `string` | `''` | 编辑器内容（受控） |
| `onChange` | `(value: string \| null) => void` | - | 内容变化回调 |
| `attrs` | `AceEditorAttrs` | 见下 | 编辑器配置 |

### attrs 配置项

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `mode` | `AceEditorMode` | `'sql'` | 语言模式（如 sql、javascript、xml、java、markdown、json、python 等） |
| `theme` | `'github' \| 'github_dark' \| 'monokai'` | `'monokai'` | 主题 |
| `readonly` | `boolean` | `false` | 是否只读 |
| `showLineNumbers` | `boolean` | `true` | 是否显示行号 |
| `highlightActiveLine` | `boolean` | `true` | 是否高亮当前行 |
| `width` | `string` | `'100%'` | 宽度 |
| `height` | `string` | `'100%'` | 高度 |
| `fontSize` | `number` | `14` | 字体大小 |
| `style` | `React.CSSProperties` | `{}` | 容器样式 |
| `className` | `string` | `''` | 容器类名 |
| `name` | `string` | `'UNIQUE_ID_OF_DIV'` | 编辑器实例名，**同一页多实例时需设为不同值** |

## 表单用法

通过 `defaultValue` 与 `initColSpan` 接入通用表单 schema：

```tsx
{
  type: 'custom',
  component: BaseAceEditor,
  defaultValue: '',
  initColSpan: BaseAceEditor.initColSpan,
  // ... 其他表单项配置
}
```

## 依赖说明

- 依赖 `react-ace`、`ace-builds`。组件内通过 `ace.config.set('basePath', ...)` 指定 CDN，避免 Ace 动态加载时的控制台告警。
- 主题（github、monokai、github_dark）已静态 import；语言模式通过 `ace-builds/esm-resolver` 按需解析，无需额外配置。
