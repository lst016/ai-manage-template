# RollbackConfirmModal

「请确认回滚」对比弹窗组件：**打开/关闭** 通过 ref 控制；内容可传入 **两段 JSON + key→label 映射** 由组件内部对比展示，或传入 `rows` / `children`。

## 功能特性

- 基于 Ant Design `Modal`，居中、可关闭（取消 / 遮罩 / 右上角 X）。
- 支持传入 `afterRollback`、`beforeRollback` 两段 JSON 与 `keyLabelMap`（key 与展示 label 的对应），组件内部展平并对比，表格列：字段（用 label）、回滚后、回滚前。
- **只展示有变动的项**：回滚后与回滚前值相同的字段/行不展示，表格仅含差异项。
- 空值（null / undefined / ''）显示禁止图标；对象/数组以 JSON 字符串展示。
- 也可继续用 `rows` 直接传表格行，或 `children` 自定义内容。
- 底部「取消」「确认」按钮。

## 使用方式

### 两段 JSON + key→label 映射（推荐）

```tsx
const afterRollback = { max: 10, value: 80, config: { base: 50 } }
const beforeRollback = { max: 20, value: null, config: { base: 100 } }
const keyLabelMap = { max: '最大匹配 (max)', value: '底分 (value)', 'config.base': '底分 (value)' }

// 泛型用两段类型的联合即可，无需手写 interface，两段字段可含 null
<RollbackConfirmModal<typeof afterRollback | typeof beforeRollback>
  ref={modalRef}
  afterRollback={afterRollback}
  beforeRollback={beforeRollback}
  keyLabelMap={keyLabelMap}
  onConfirm={() => { /* 回滚逻辑 */ }}
/>
```

嵌套 key 会展平为路径（如 `config.base`），在 `keyLabelMap` 中用该路径作 key 即可。泛型推荐用 `typeof afterRollback | typeof beforeRollback` 从数据推断；若两段结构完全一致也可手写 `RollbackConfirmModalProps<YourConfig>`。

### 直接传 rows

```tsx
<RollbackConfirmModal
  ref={modalRef}
  rows={[
    { field: '最大匹配 (max)', afterRollback: '10', beforeRollback: '20' },
    { field: '底分 (value)', afterRollback: '80', beforeRollback: '—' },
  ]}
  onConfirm={() => { /* 回滚逻辑 */ }}
/>
```

### 自定义内容（children）

传 `children` 时只渲染自定义内容，不渲染表格。

```tsx
<RollbackConfirmModal ref={modalRef} onConfirm={handleConfirm}>
  <div>自定义对比内容...</div>
</RollbackConfirmModal>
```

## API

### RollbackConfirmModalRef（ref 暴露的方法）

| 方法 | 说明 |
|------|------|
| `open()` | 打开弹窗 |
| `close()` | 关闭弹窗 |

### RollbackConfirmModalProps&lt;T&gt;（组件 props，T 默认 object）

| 属性 | 类型 | 说明 |
|------|------|------|
| onCancel | `() => void` | 关闭时回调（取消 / 遮罩 / X） |
| onConfirm | `() => void` | 点击「确认」回调 |
| title | `string` | 标题，不传则用默认「请确认回滚」 |
| afterRollback | `T` | 回滚后的数据（与 beforeRollback 一起传入时做 JSON 对比） |
| beforeRollback | `T` | 回滚前的数据（与 afterRollback 一起传入时做 JSON 对比） |
| keyLabelMap | `Record<string, string>` | JSON key → 展示 label，未配置的 key 用 key 本身 |
| rows | `RollbackConfirmRow[]` | 表格行，与 afterRollback+beforeRollback 二选一 |
| children | `ReactNode` | 自定义内容，与 rows/JSON 二选一 |
| modalProps | `Omit<ModalProps, ...>` | 透传给 Ant Design Modal 的其余属性 |

## 示例页面

在系统菜单下可访问：**系统设定 → 回滚确认弹窗示例**（路由：`system/rollbackConfirmDemo`）。示例中故意包含「无变动」数据（如 same 字段、版本号行），打开弹窗可看到仅展示有变动的项。
