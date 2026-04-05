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
- [ ] 验收测试
- [ ] Git 提交

## 当前进度
✅ T1-T5 全部完成

## 已完成清单

### T1: 配置版本历史 (后端)
- ✅ `backend/sql/v3.8-m3.8-version.sql` - 创建 page_config_version 表
- ✅ `backend/src/main/java/com/aimanage/entity/PageConfigVersion.java` - 版本实体
- ✅ `backend/src/main/java/com/aimanage/repository/PageConfigVersionRepository.java` - 版本 Repository
- ✅ 修改 `ConfigService.java` - 创建版本快照（createPage/updatePage/importPage）
- ✅ 修改 `ConfigController.java` - 新增 /versions/{pageKey}, /versions/{pageKey}/{version}, /versions/{pageKey}/{version}/rollback

### T2: 配置导入导出
- ✅ `ConfigExportDTO.java` - 导入导出 DTO
- ✅ ConfigController 已有的 /export/{pageKey}, /import 接口

### T3: 前端版本历史 UI
- ✅ `frontend/src/pages/config/VersionHistory.tsx` - 版本历史组件（Table + Modal 详情 + 回滚）

### T4: 配置导入导出 UI
- ✅ ConfigManagement.tsx 已有的导出/导入功能（下载 JSON + 上传 JSON）

### T5: AI 配置推荐
- ✅ `backend/src/main/java/com/aimanage/dto/ConfigRecommendDTO.java` - 推荐 DTO
- ✅ `backend/src/main/java/com/aimanage/service/ConfigRecommendService.java` - 推荐统计服务
- ✅ 修改 ConfigController.java - 新增 /recommend/{pageKey}
- ✅ 前端 API `getConfigRecommend` + `AIRecommendPanel` 组件

### 前端 API 封装
- ✅ `frontend/src/api/config.ts` - 新增 getVersions, getVersionDetail, rollbackVersion, getConfigRecommend

## 验证状态
- [x] 后端编译: 通过（仅预存错误，无本次变更引入的错误）
- [ ] 前端编译: 待验证
- [ ] 功能测试: 待执行
