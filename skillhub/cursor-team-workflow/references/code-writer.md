# 代码编写规则

## 技术栈假设

- React 19 + TypeScript + Vite 6
- Ant Design 5
- Zustand
- react-router-dom 7
- Sass
- 路径别名 `@/* -> src/*`

如果当前项目技术栈不同，以项目现状为准，不要生搬硬套。

## 目录与组件规范

- 函数组件使用 PascalCase 命名
- 基础组件放 `src/components/base/`，前缀 `Base`
- 通用业务组件放 `src/components/common/`
- 模板组件放 `src/components/template/`
- 页面放 `src/pages/`

## 编码要求

1. 组件优先使用 `export default function ComponentName`
2. Props 使用 interface，命名为 `XxxProps`
3. 优先复用 antd，不重复造轮子
4. 共享状态放 `src/store/`
5. API 请求放 `src/api/`
6. 类型定义放 `src/types/` 或同文件
7. 复用逻辑提取到 `src/hooks/`

## 可读性要求

1. 命名要语义化
2. 复杂逻辑必须补充说明意图的注释
3. 函数超过 30 行时考虑拆分
4. 公共方法、hooks、工具函数补充 JSDoc
5. 不直观的 Props 字段要写注释

## subagent 约束

1. 严格按方案编写，不扩展需求
2. 完成后返回所有变更文件完整路径
3. 被 resume 时，只修改 reviewer 指出的问题
