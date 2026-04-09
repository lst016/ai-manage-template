# V27.0 Phase 2 执行计划 - 灾备与恢复后端

**创建时间:** 2026-04-09 18:03

## 目标
完成 V27.0 F1+F2+F3 后端缺失文件开发

## 缺失文件清单

### F1 灾备与恢复（缺失）
- [ ] `entity/ConfigSnapshot.java` - 配置快照实体
- [ ] `repository/ConfigSnapshotRepository.java` - 配置快照 Repository
- [ ] `service/DataMigrationService.java` - 数据迁移服务（全量导出/导入）
- [ ] `controller/BackupController.java` - 备份 REST API

### F2 流量治理（缺失）
- [ ] `service/RateLimitService.java` - 滑动窗口 + 令牌桶限流
- [ ] `config/CircuitBreakerConfig.java` - 熔断器配置

### F3 企业管理（缺失）
- [ ] `dto/DeptTreeDTO.java` - 部门树 DTO
- [ ] `dto/UserDetailDTO.java` - 用户详情 DTO
- [ ] `service/UserManagementService.java` - 用户管理服务
- [ ] `controller/UserManagementController.java` - 用户管理 REST API

### 已存在（无需重复创建）
- BackupRecord.java ✅
- CircuitBreakerState.java ✅
- SysDepartment.java ✅
- BackupRecordRepository.java ✅
- CircuitBreakerRepository.java ✅
- DepartmentRepository.java ✅
- BackupService.java ✅
- CircuitBreakerService.java ✅
- DepartmentService.java ✅
- SystemController.java ✅

## 执行步骤

### Step 1: 创建 ConfigSnapshot 实体 + Repository
### Step 2: 创建 DataMigrationService（数据导出/导入）
### Step 3: 创建 BackupController（REST API）
### Step 4: 创建 RateLimitService（限流）
### Step 5: 创建 CircuitBreakerConfig
### Step 6: 创建 DTOs（DeptTreeDTO + UserDetailDTO）
### Step 7: 创建 UserManagementService + Controller
### Step 8: 编译验证（mvn compile）
### Step 9: API 测试

## 技术规范
- 包路径: `com.aimanage`
- 使用 JPA（Lombok + @Entity）
- REST API 返回统一格式
- 参考现有 Service/Controller 风格
