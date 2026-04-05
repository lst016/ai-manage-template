# V3.8 执行计划
创建时间: 2026-04-05 14:50

## 目标
配置版本管理 + 导入导出 + AI 配置推荐

## 步骤
- [x] T1: 配置版本历史 (后端 entity/repo/service/controller + SQL)
- [x] T2: 配置导入导出 API
- [x] T3: 前端版本历史 UI (VersionHistory.tsx)
- [x] T4: 配置导入导出 UI
- [x] T5: AI 配置推荐 (后端统计服务)
- [x] Git 提交
- [ ] 验收测试（需要运行 SQL + 重启后端）

## 当前进度
✅ T1-T5 全部完成并提交 (commit 8b8cc72)

## 已完成清单

### T1: 配置版本历史 (后端)
- ✅ `backend/sql/v3.8-m3.8-version.sql` - 创建 page_config_version 表
- ✅ `backend/src/main/java/com/aimanage/entity/PageConfigVersion.java` - 版本实体
- ✅ `backend/src/main/java/com/aimanage/repository/PageConfigVersionRepository.java` - 版本 Repository
- ✅ 修改 `ConfigService.java` - 创建版本快照（createPage/updatePage/importPage 时）
- ✅ 修改 `ConfigController.java` - 新增:
  - GET /api/config/versions/{pageKey} - 版本列表
  - GET /api/config/versions/{pageKey}/{version} - 版本详情
  - POST /api/config/versions/{pageKey}/{version}/rollback - 回滚

### T2: 配置导入导出
- ✅ `backend/src/main/java/com/aimanage/dto/ConfigExportDTO.java` - 导入导出 DTO
- ✅ ConfigController 已有的 /export/{pageKey}, /import 接口（复用）

### T3: 前端版本历史 UI
- ✅ `frontend/src/pages/config/VersionHistory.tsx` - 版本历史组件（antd Table + Modal 详情 + 回滚按钮）

### T4: 配置导入导出 UI
- ✅ ConfigManagement.tsx 已有的导出/导入功能（下载 JSON + 上传 JSON 预览导入）

### T5: AI 配置推荐
- ✅ `backend/src/main/java/com/aimanage/dto/ConfigRecommendDTO.java` - 推荐 DTO (接受率/修改率/拒绝率/高分配置)
- ✅ `backend/src/main/java/com/aimanage/service/ConfigRecommendService.java` - 推荐统计服务（基于 config_feedback 表）
- ✅ 修改 ConfigController.java - 新增 GET /api/config/recommend/{pageKey}
- ✅ 前端 AIRecommendPanel 组件（反馈统计 + 高分配置推荐）
- ✅ 前端 API `getConfigRecommend` + `AIRecommendPanel` 组件

### 前端 API 封装 (config.ts)
- ✅ getVersions, getVersionDetail, rollbackVersion, getConfigRecommend

## 验证状态
- [x] 后端编译: 通过（仅预存错误，无本次变更引入的错误）
- [x] 前端编译: 通过（仅预存错误，无本次变更引入的错误）
- [x] Git 提交: ✅ (8b8cc72)
- [ ] 功能测试: 待执行（需先运行 SQL 迁移 + 重启后端）

## 遗留预存问题（与本任务无关）
- AiPromptTemplateRepository.java - 编译错误（缺少 AiPromptTemplate entity）
- ConfigFeedbackController.java - 编译错误
- wizard 相关文件 - TypeScript 类型错误
