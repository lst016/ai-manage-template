# V2.0 M2.6 进度

**更新时间：** 2026-04-05 11:35
**状态：** ✅ 完成

---

## M2.6 - 表单完整校验 + 动态字段

### 完成内容

#### 1. 前端改动 ✅

**1.1 扩展 FormColumn 类型** (`DialogForm.tsx`)

新增字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| `rules` | `Rule[]` | 校验规则对象，支持 pattern/min/max/minLength/maxLength/validator |
| `cascade` | `CascadeConfig` | 级联下拉配置 |
| `displayWhen` | `DisplayCondition[]` | 满足条件时显示 |
| `dependencies` | `string[]` | 依赖字段列表 |

新增表单类型：
- `image` - 图片上传（单张）
- `textarea` - 多行文本输入
- `enum` - 枚举选择（与 select 相同实现）

**1.2 增强 buildRules 函数**
- 支持 `required` - 必填校验
- 支持 `pattern` - 正则校验（支持 RegExp 或字符串）
- 支持 `minLength/maxLength` - 字符长度校验
- 支持 `min/max` - 数值范围校验
- 支持 `validator` - 自定义异步校验函数
- 支持自定义错误消息 `message`

**1.3 级联下拉支持**
- 通过 `cascade` 配置实现父级→子级联动
- 父级值变化时自动清空子级并更新选项
- 使用 `cascadeOptions` state 管理动态选项

**1.4 动态显示支持**
- `displayWhen` 条件数组，全部满足时显示字段
- 支持多值匹配（数组形式）
- `visible === false` 时字段不渲染

**1.5 onValuesChange 回调**
- 新增 `onValuesChange` prop
- 表单值变化时触发，回传 changedValues 和 allValues

#### 2. 配置示例

```typescript
const formColumns: FormColumn[] = [
  {
    field: 'name',
    title: '名称',
    type: 'input',
    required: true,
    rules: [
      { minLength: 2, message: '名称至少2个字符' },
      { maxLength: 50, message: '名称最多50个字符' }
    ]
  },
  {
    field: 'email',
    title: '邮箱',
    type: 'input',
    rules: [
      { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '邮箱格式不正确' }
    ]
  },
  {
    field: 'province',
    title: '省份',
    type: 'select',
    options: [
      { label: '北京', value: 'bj' },
      { label: '上海', value: 'sh' },
      { label: '广东', value: 'gd' }
    ]
  },
  {
    field: 'city',
    title: '城市',
    type: 'select',
    cascade: {
      field: 'district',
      options: {
        'bj': [{ label: '东城区', value: 'dc' }, { label: '西城区', value: 'xc' }],
        'sh': [{ label: '黄浦区', value: 'hp' }, { label: '浦东新区', value: 'pd' }],
        'gd': [{ label: '广州', value: 'gz' }, { label: '深圳', value: 'sz' }]
      }
    }
  },
  {
    field: 'type',
    title: '类型',
    type: 'select',
    options: [
      { label: '类型A', value: 'A' },
      { label: '类型B', value: 'B' }
    ]
  },
  {
    field: 'detail',
    title: '详情（仅类型A显示）',
    type: 'textarea',
    displayWhen: [
      { field: 'type', value: 'A' }
    ]
  }
]
```

### 遗留问题

- 无

### 后续任务

- [ ] 测试必填校验功能
- [ ] 测试正则校验功能
- [ ] 测试级联下拉功能
- [ ] 测试动态显示功能
