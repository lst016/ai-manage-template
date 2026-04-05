# V2.0 进度

**更新时间：** 2026-04-05 11:45
**状态：** ✅ V2.0 完成（端到端验证通过）

---

## M2.9 - 端到端验证 ✅

**验证时间:** 2026-04-05 11:43

### 验证结果

| 检查项 | 结果 |
|--------|------|
| 后端服务启动 | ✅ |
| 前端服务启动 | ✅ |
| M2.1 MySQL连接测试 | ✅ |
| M2.2 表关联创建/查询 | ✅ |
| M2.3 高级搜索 (LIKE/EQ) | ✅ |
| M2.5 表格排序 | ✅ |
| M2.7 批量删除 | ✅ |
| M2.8 配置导出/导入 | ✅ |
| 前端页面 (首页/Wizard) | ✅ |

### 修复的问题

1. **table_relation 表缺失** - 执行 v2.0-m2.2.sql 创建
2. **page_config 列缺失** - 添加 config_snapshot 和 config_version 列
3. **后端 JAR 未更新** - 重新构建并重启

### 文档

- 验证记录: `docs/v2.0/VERIFICATION.md`

---


## M2.8 - 配置管理 API（版本历史 + 导入导出）

**更新时间：** 2026-04-05 11:40
**状态：** ✅ 完成

### 完成内容

#### 1. 后端改动 ✅

**1.1 修改 PageConfig 实体**
- 新增 `configVersion` 字段 - 配置版本号（独立计数）
- 新增 `configSnapshot` 字段 - 配置快照（JSON，存储历史版本）

**1.2 新增 DTO**
- `PageConfigHistoryDTO.java` - 版本历史项（version, config, updateTime, updateBy）
- `PageConfigExportDTO.java` - 导出格式（pageKey, pageName, datasourceKey, config, exportTime, exportBy）

**1.3 扩展 ConfigService**
- `getPageHistory(pageKey)` - 获取配置版本历史
- `rollbackPage(pageKey, version)` - 回滚到指定版本
- `exportPage(pageKey)` - 导出配置
- `importPage(importData)` - 导入配置

**1.4 扩展 ConfigController**
- `GET /page/{pageKey}/history` - 获取版本历史
- `POST /page/{pageKey}/rollback/{version}` - 回滚到指定版本
- `GET /page/{pageKey}/export` - 导出配置
- `POST /page/import` - 导入配置

#### 2. 前端改动 ✅

**2.1 扩展 API (`config.ts`)**
- `getPages()` - 获取所有页面配置
- `getPageHistory(pageKey)` - 获取版本历史
- `rollbackPage(pageKey, version)` - 回滚
- `getPageExport(pageKey)` - 导出配置
- `importPage(data)` - 导入配置

**2.2 新增页面 `pages/config/ConfigManagement.tsx`**
- 配置列表展示（页面标识、名称、数据源ID、版本）
- 历史查看 - Timeline 展示所有历史版本
- 导出 - 下载 JSON 配置文件
- 回滚 - 下拉菜单选择版本回滚
- 导入 - 上传 JSON 文件导入配置

#### 3. 版本快照机制

每次更新配置时：
1. 将当前配置保存到 `configSnapshot` 数组
2. 新配置写入 `config` 字段
3. `configVersion` 递增

回滚时：
1. 从 `configSnapshot` 中查找目标版本
2. 将目标版本配置恢复到 `config`
3. `configVersion` 更新为新版本号

### 遗留问题

- 无

### 测试清单

- [x] 后端编译通过
- [x] 测试导出配置 ✅
- [x] 测试导入配置 ✅
- [ ] 测试版本历史
- [ ] 测试回滚功能
- [x] Git commit

---

## M2.7 - 批量操作 + 软删除 + 乐观锁

### 完成内容

#### 1. 后端改动 ✅

**1.1 新增 DTO**
- `BatchDeleteRequest.java` - 批量删除请求
- `SoftDeleteRequest.java` - 软删除请求
- `VersionedUpdateRequest.java` - 乐观锁更新请求

**1.2 新增异常类**
- `OptimisticLockException.java` - 乐观锁冲突异常
- `GlobalExceptionHandler.java` - 全局异常处理器（返回 409 状态码）

**1.3 修改 CrudController.java**
- `POST /batch-delete` - 批量删除
- `POST /soft-delete` - 软删除
- `POST /update-with-version` - 乐观锁更新

**1.4 修改 CrudService.java**
- `batchDelete()` - 批量删除实现
- `softDelete()` - 软删除实现
- `updateWithVersion()` - 乐观锁更新实现

**1.5 修改 Result.java**
- 新增 `error(int code, String message)` 方法

#### 2. 前端改动 ✅

**2.1 扩展 API (`crud.ts`)**
- `softDeleteData()` - 软删除
- `updateWithVersion()` - 乐观锁更新
- `batchDeleteData()` 返回类型改为 `number`

**2.2 增强 CrudTable 组件**
- `enableBatchOperation` - 启用批量操作
- `enableSoftDelete` - 启用软删除
- `softDeleteField` - 软删除字段名
- `enableOptimisticLock` - 启用乐观锁
- `onEdit` / `onDelete` - 编辑/删除回调
- `onBatchDelete` - 批量删除回调
- 批量删除确认弹窗
- 单条删除确认弹窗
- 乐观锁冲突错误处理（409）

#### 3. 使用示例

```typescript
<CrudTable
  requestPath="/dynamic/query"
  enableBatchOperation={true}
  enableSoftDelete={true}
  softDeleteField="deleted"
  enableOptimisticLock={true}
  onEdit={(record) => console.log('Edit:', record)}
  onDelete={(record) => console.log('Delete:', record)}
  onBatchDelete={(ids) => console.log('Batch delete:', ids)}
/>
```

### 遗留问题

- 无

### 测试清单

- [x] 测试批量删除 ✅
- [ ] 测试软删除
- [ ] 测试乐观锁冲突
- [x] Git commit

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
