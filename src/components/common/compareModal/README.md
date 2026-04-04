# CompareModal

通用对比弹窗：**标题可自定义**，**支持多列对比**，通过 ref 控制打开/关闭；空单元格显示禁止图标。**只展示有变动的项**（至少两列值不同的字段/行），无变动的行不展示。支持两种用法：① 直接传 `columns` + `rows`；② 传 **JSON 数组 + KeyLabelMap** 由组件内部生成多列对比表。

## 使用方式

### 方式一：传入 compareData + keyLabelMap（多列 JSON 对比）

```tsx
import { CompareModal, type CompareModalRef, type CompareDataItem, type KeyLabelMap } from '@/components/common'
import { useRef } from 'react'

const modalRef = useRef<CompareModalRef>(null)

const compareData = [
  { title: '版本 A', data: { max: 10, value: 80, config: { base: 50 } } },
  { title: '版本 B', data: { max: 20, value: null, config: { base: 100 } } },
  { title: '版本 C', data: { max: 15, value: 90, config: { base: 60 } } },
] satisfies CompareDataItem[]
const keyLabelMap: KeyLabelMap = {
  max: '最大匹配',
  value: '底分',
  'config.base': '底分',
}

// 泛型用各列 data 类型的联合，无需手写 interface
<CompareModal<typeof compareData[number]['data']>
  ref={modalRef}
  title="配置对比"
  compareData={compareData}
  keyLabelMap={keyLabelMap}
/>
```

- `compareData`：每项为 `{ title: 列标题, data: 该列 JSON 对象 }`，支持嵌套（会展平为路径如 `config.base`）。推荐用 `satisfies CompareDataItem[]` 校验，泛型传 `typeof compareData[number]['data']` 从数据推断；或手写 `CompareDataItem<YourType>[]`。
- `keyLabelMap`：key（展平后的路径）→ 第一列「字段」的展示文案，未配置的 key 用 key 本身。
- 第一列表头默认使用 i18n `compareModal.field`（字段），可通过 `fieldColumnTitle` 覆盖。

### 方式二：直接传 columns + rows

```tsx
const columns: CompareModalColumn[] = [
  { key: 'field', title: '字段' },
  { key: 'v1', title: '版本 A' },
  { key: 'v2', title: '版本 B' },
]
const rows: CompareModalRow[] = [
  { field: '最大匹配', v1: '10', v2: '20' },
  { field: '底分', v1: '80', v2: '', },  // 空值显示禁止图标
]

<CompareModal ref={modalRef} title="配置对比" columns={columns} rows={rows} />
```

- **只展示有变动**：多列对比时，仅展示「至少两列值不同」的字段/行；单列或全部相同则不过滤。
- **底部按钮**：始终显示「取消」+「确认」；传入 `onConfirm` 时点击确认会先执行再关闭，否则仅关闭。按钮文案默认 i18n。

## API

| 属性 | 类型 | 说明 |
|------|------|------|
| title | `ReactNode` | 弹窗标题，支持自定义 |
| columns | `CompareModalColumn[]` | 列配置（与 compareData 二选一） |
| rows | `CompareModalRow[]` | 行数据（与 compareData 二选一） |
| compareData | `CompareDataItem<T>[]` | 多列对比：每项 `{ title, data }`，泛型 `T` 约束 `data` 结构（Props 支持 `CompareModalProps<T>`） |
| keyLabelMap | `KeyLabelMap` | key→label，仅与 compareData 一起生效 |
| fieldColumnTitle | `ReactNode` | 第一列「字段」表头，不传用 i18n `compareModal.field` |
| onCancel | `() => void` | 关闭回调 |
| onConfirm | `() => void` | 点击确认时回调（不传则仅关闭弹窗） |
| confirmText | `ReactNode` | 确认按钮文案，不传则用 i18n `common.confirm` |
| cancelText | `ReactNode` | 取消/关闭按钮文案，不传则用 i18n `common.cancel` |
| modalProps | `ModalProps` | 透传 Ant Design Modal 其余属性 |

**Ref**：`open()`、`close()`

## 示例页面

在系统菜单下可访问：**系统设定 → 对比弹窗示例**（路由：`system/compareModalDemo`）。示例中故意包含「无变动」数据（如 version 三列相同、「版本号」行三列同），打开弹窗可看到仅展示有变动的项。
