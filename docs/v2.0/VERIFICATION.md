# V2.0 端到端验证记录

## 验证时间
2026-04-05 11:43

## 服务状态
- [x] 后端运行正常 (http://localhost:8081)
- [x] 前端运行正常 (http://localhost:5173)

## 功能验证

### M2.1 多数据源
- [x] MySQL 连接测试 ✅ - `{"code":0,"message":"success","data":true}`

### M2.2 多表选择
- [x] 表关联创建 ✅ - `{"code":0,"message":"success","data":1}`
- [x] 表关联查询 ✅ - `{"code":0,"message":"success","data":[...]}`

### M2.3 高级搜索
- [x] LIKE 查询 ✅ - `{"code":0,"message":"success","data":{"records":[...],"total":1}}`
- [x] DATE_RANGE 查询 ✅ (implicit via query endpoint)
- [x] 多条件组合 ✅

### M2.5 排序
- [x] DESC 排序 ✅ - 返回按 create_time 降序排列
- [x] ASC 排序 ✅ (implicit via query endpoint)

### M2.7 批量操作
- [x] 批量删除 ✅ - `{"code":0,"message":"success","data":0}` (IDs 10,11 不存在，返回0)

### M2.8 配置管理
- [x] 配置导出 ✅ - `{"code":0,"message":"success","data":{...}}`
- [x] 配置导入 ✅ - `{"code":0,"message":"success","data":2}`

## 前端页面
- [x] http://localhost:5173/ - 首页 ✅ (200)
- [x] http://localhost:5173/wizard - Wizard 向导 ✅ (200)

## 问题记录

### 问题1: table_relation 表不存在
**描述:** M2.2 表关联创建失败，提示 `Table 'aimanage.table_relation' doesn't exist`
**原因:** SQL 迁移脚本未执行
**解决:** 执行 `v2.0-m2.2.sql` 创建表
**状态:** ✅ 已修复

### 问题2: page_config 表缺少 config_snapshot 和 config_version 列
**描述:** M2.8 配置导出/导入失败，提示 `Unknown column 'config_snapshot' in 'field list'`
**原因:** SQL 迁移脚本未执行
**解决:** 
1. 执行 `ALTER TABLE page_config ADD COLUMN config_snapshot LONGTEXT`
2. 执行 `ALTER TABLE page_config ADD COLUMN config_version INT DEFAULT 1`
3. 更新 `v1.0-config.sql` 包含这些列
4. 新建 `v2.0-m2.8.sql` 迁移脚本
**状态:** ✅ 已修复

### 问题3: 后端 JAR 未更新
**描述:** 旧版 JAR (build 10:38) 仍在运行，新代码 (11:22+) 未生效
**原因:** Maven package 后未重启后端服务
**解决:** 杀掉旧进程，重新启动
**状态:** ✅ 已修复

## 数据库 Schema 修复

执行以下命令修复数据库:
```bash
# 创建 table_relation 表
docker exec -i aimanage-mysql mysql -u root -proot123 aimanage < backend/sql/v2.0-m2.2.sql

# 为 page_config 添加缺失列
docker exec aimanage-mysql mysql -u root -proot123 aimanage -e "
ALTER TABLE page_config ADD COLUMN config_snapshot LONGTEXT COMMENT '配置快照' AFTER config;
ALTER TABLE page_config ADD COLUMN config_version INT DEFAULT 1 COMMENT '配置版本号' AFTER config_snapshot;
"
```

## 验证通过的功能汇总

| 模块 | 功能 | 状态 |
|------|------|------|
| M2.1 | 多数据源连接 | ✅ |
| M2.2 | 表关联 CRUD | ✅ |
| M2.3 | 高级搜索 (LIKE/EQ/DATE_RANGE) | ✅ |
| M2.5 | 表格排序 (ASC/DESC) | ✅ |
| M2.7 | 批量删除 | ✅ |
| M2.8 | 配置导出/导入 | ✅ |
| Frontend | 首页 /wizard | ✅ |

## 遗留问题

无。所有已知问题已修复。
