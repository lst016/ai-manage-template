# V3.8 - 配置版本管理 + 导入导出

**版本日期：** 2026-04-05

## 背景

M3.7 完成了 AI 配置反馈系统，用户可以对 AI 生成的配置打分（accept/modify/reject）。V3.8 基于反馈数据，构建：
1. **配置版本历史** - 每次配置变更自动记录版本
2. **配置回滚** - 任意版本回滚
3. **配置导入导出** - JSON 格式配置分享
4. **AI 配置推荐** - 基于历史反馈推荐优质配置方案

---

## 功能清单

### T1: 配置版本历史

**需求：**
- 每次 `page_config` 更新时，自动创建版本快照
- `PageConfigVersion` 实体：id, pageKey, version, configSnapshot(JSON), changeType, createdBy, createdAt
- API: 列表 /versions/{pageKey}、详情 /versions/{pageKey}/{version}、回滚 /versions/{pageKey}/{version}/rollback

**文件：**
- `backend/src/main/java/com/aimanage/entity/PageConfigVersion.java` (新建)
- `backend/src/main/java/com/aimanage/repository/PageConfigVersionRepository.java` (新建)
- `backend/src/main/java/com/aimanage/service/PageConfigService.java` (修改 - 保存时创建版本)
- `backend/src/main/java/com/aimanage/controller/PageConfigController.java` (修改 - 新增版本 API)

**SQL：**
- `backend/sql/v3.8-m3.8-version.sql`

**验收：**
- [ ] 修改配置后，版本列表增加一条记录
- [ ] 可以查看任意版本的配置详情
- [ ] 回滚后配置生效

---

### T2: 配置导入导出

**需求：**
- 导出：GET /api/config/export/{pageKey} 返回完整配置 JSON
- 导入：POST /api/config/import 上传 JSON 创建/更新配置
- 支持批量导入多表配置

**文件：**
- `backend/src/main/java/com/aimanage/dto/ConfigExportDTO.java` (新建)
- `backend/src/main/java/com/aimanage/controller/PageConfigController.java` (修改 - 新增 import/export API)

**验收：**
- [ ] 导出的 JSON 包含完整配置（表配置、列配置、关联关系）
- [ ] 导入 JSON 后配置立即生效
- [ ] 导入时校验格式，错误时提示

---

### T3: 前端版本历史 UI

**需求：**
- 在 `ConfigManagement` 页面添加「版本历史」按钮
- 版本列表：时间、版本号、变更类型、操作人
- 操作：查看详情、回滚

**文件：**
- `frontend/src/pages/config/ConfigManagement.tsx` (修改 - 添加版本历史面板)
- `frontend/src/pages/config/VersionHistory.tsx` (新建 - 版本历史组件)

**API：**
- GET /api/config/versions/{pageKey}
- GET /api/config/versions/{pageKey}/{version}
- POST /api/config/versions/{pageKey}/{version}/rollback

**验收：**
- [ ] 可以在配置管理页面查看版本历史
- [ ] 可以回滚到指定版本

---

### T4: 配置导入导出 UI

**需求：**
- ConfigManagement 页面添加「导出」「导入」按钮
- 导出：下载 JSON 文件
- 导入：上传 JSON 文件，显示预览，确认后导入

**文件：**
- `frontend/src/pages/config/ConfigManagement.tsx` (修改 - 添加导入导出)

**验收：**
- [ ] 导出按钮下载配置 JSON
- [ ] 导入按钮支持上传 JSON 并预览

---

### T5: AI 配置推荐（简单统计）

**需求：**
- 基于 `config_feedback` 表的统计，给出推荐配置
- 统计每个 pageKey 下 accept/modify/reject 比例
- 推荐 rating >= 4 的配置作为参考

**文件：**
- `backend/src/main/java/com/aimanage/service/ConfigRecommendService.java` (新建)
- `backend/src/main/java/com/aimanage/dto/ConfigRecommendDTO.java` (新建)
- API: GET /api/config/recommend/{pageKey}

**验收：**
- [ ] 返回该 pageKey 下评分 >= 4 的配置推荐
- [ ] 返回接受率统计

---

## API 清单

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/config/versions/{pageKey} | 获取版本历史列表 |
| GET | /api/config/versions/{pageKey}/{version} | 获取指定版本详情 |
| POST | /api/config/versions/{pageKey}/{version}/rollback | 回滚到指定版本 |
| GET | /api/config/export/{pageKey} | 导出配置 JSON |
| POST | /api/config/import | 导入配置 JSON |
| GET | /api/config/recommend/{pageKey} | AI 配置推荐 |

---

## SQL Schema

```sql
-- page_config_version 表
CREATE TABLE IF NOT EXISTS page_config_version (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    page_key VARCHAR(100) NOT NULL,
    version INT NOT NULL,
    config_snapshot JSON NOT NULL,
    change_type VARCHAR(20),  -- 'create' | 'update' | 'rollback' | 'import'
    created_by VARCHAR(100),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_page_key_version (page_key, version)
);
```

---

## 文件变更清单

### 后端新建
- `backend/src/main/java/com/aimanage/entity/PageConfigVersion.java`
- `backend/src/main/java/com/aimanage/repository/PageConfigVersionRepository.java`
- `backend/src/main/java/com/aimanage/service/ConfigRecommendService.java`
- `backend/src/main/java/com/aimanage/dto/ConfigRecommendDTO.java`
- `backend/src/main/java/com/aimanage/dto/ConfigExportDTO.java`

### 后端修改
- `backend/src/main/java/com/aimanage/service/PageConfigService.java` (创建版本)
- `backend/src/main/java/com/aimanage/controller/PageConfigController.java` (新增 API)

### 前端新建
- `frontend/src/pages/config/VersionHistory.tsx`

### 前端修改
- `frontend/src/pages/config/ConfigManagement.tsx`

### SQL
- `backend/sql/v3.8-m3.8-version.sql`

---

## 验收标准

- [ ] T1: 配置版本历史自动创建
- [ ] T2: 配置导入导出功能正常
- [ ] T3: 前端版本历史 UI 可用
- [ ] T4: 导入导出 UI 可用
- [ ] T5: AI 配置推荐返回正确统计
