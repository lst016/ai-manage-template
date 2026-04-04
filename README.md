# manage-template

React 19 + Vite + Ant Design + Zustand + React Router 后台模板。

## 技术栈

- React 19、TypeScript
- Vite 6
- Ant Design 5（含 React 19 兼容补丁）
- Zustand、React Router 7
- Axios、dayjs、clipboard、thenby

## 目录结构

```
src/
├── api/           # 接口
├── constants/     # 常量
├── hooks/         # 自定义 hooks
├── layouts/       # 布局
├── pages/         # 页面
├── request/       # axios 封装
├── routes/        # 路由
├── store/         # Zustand
├── types/         # 类型
├── utils/         # 工具
├── App.tsx
├── main.tsx
└── vite-env.d.ts
```

## 环境

| 环境 | 启动 | 构建 |
|------|------|------|
| dev  | `npm run dev` | `npm run build:dev` |
| test | `npm run dev:test` | `npm run build:test` |
| prod | `npm run dev:prod` | `npm run build` |

环境变量见 `.env.dev` / `.env.test` / `.env.prod`（`VITE_APP_ENV`、`VITE_APP_API_BASE` 等）。

## 安装与运行

```bash
npm install
npm run dev
```

构建产物在 `dist/`，本地预览：`npm run preview` 或 `npm run preview:prod`。

### 代码审查 
git 最低版本 2.32+
搞不定执行 git update-git-for-windows