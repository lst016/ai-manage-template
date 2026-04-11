# V36.0 Phase 2-5 执行计划

项目路径: ~/Desktop/agent/projects/ai-manage-template/

## 阶段清单

| Phase | 内容 | 目录 |
|-------|------|------|
| Phase 2 | AutoML 后端 | backend/src/main/java/com/aimanage/ |
| Phase 3 | A/B Test 后端 | backend/src/main/java/com/aimanage/ |
| Phase 4 | Funnel Analysis 后端 | backend/src/main/java/com/aimanage/ |
| Phase 5 | Custom Metrics 后端 | backend/src/main/java/com/aimanage/ |

## Phase 2: AutoML 后端

### 实体设计
1. `entity/MlTrainingJob.java` - 训练任务（name/modelType/dataset/status/metrics/algorithm/createdAt）
2. `entity/MlModel.java` - 模型（name/modelType/version/artifactPath/metrics/status/createdAt）
3. `entity/MlDataset.java` - 数据集（name/description/schema/dataPath/rowCount/createdAt）
4. `entity/MlEvaluation.java` - 评估结果（jobId/modelId/accuracy/precision/recall/f1/auc/createdAt）

### Repository
- MlTrainingJobRepository.java
- MlModelRepository.java  
- MlDatasetRepository.java
- MlEvaluationRepository.java

### Service
- MlTrainingService.java - 训练任务 CRUD + 启动/停止/状态管理
- MlModelService.java - 模型版本管理 + 对比
- MlDatasetService.java - 数据集管理
- MlEvaluationService.java - 评估结果管理

### Controller
- MlTrainingController.java - REST API /api/ml-training/*
- MlModelController.java - REST API /api/ml-model/*

### SQL
- sql/v36.0-automl.sql - 4张表 DDL

## Phase 3: A/B Test 后端

### 实体设计
1. `entity/AbExperiment.java` - 实验（name/description/trafficSplit/status/startDate/endDate/targetMetric/confidenceLevel）
2. `entity/AbVariant.java` - 变体（experimentId/name/weight/config）
3. `entity/AbResult.java` - 结果（experimentId/variantId/sampleSize/conversionRate/confidenceLevel/pValue/isSignificant）
4. `entity/AbAssignment.java` - 用户分配（experimentId/userId/variantId/assignedAt）

### Repository
- AbExperimentRepository.java
- AbVariantRepository.java
- AbResultRepository.java
- AbAssignmentRepository.java

### Service
- AbTestService.java - 实验 CRUD + 流量分配 + 统计显著性计算

### Controller
- AbTestController.java - REST API /api/ab-test/*

### SQL
- sql/v36.0-ab-test.sql - 4张表 DDL

## Phase 4: Funnel Analysis 后端

### 实体设计
1. `entity/Funnel.java` - 漏斗（name/description/steps/filterConfig/status/createdBy/createdAt）
2. `entity/FunnelStep.java` - 漏斗步骤（funnelId/name/eventName/conditions/orderNum）
3. `entity/FunnelResult.java` - 漏斗结果（funnelId/date/stepId/userCount/conversionRate）
4. `entity/RetentionCohort.java` - 留存队列（cohortDate/period/retentionRate/cohortSize/retainedUsers）

### Repository
- FunnelRepository.java
- FunnelStepRepository.java
- FunnelResultRepository.java
- RetentionCohortRepository.java

### Service
- FunnelService.java - 漏斗 CRUD + 分析
- RetentionService.java - 留存分析

### Controller
- FunnelController.java - REST API /api/funnel/*

### SQL
- sql/v36.0-funnel-analysis.sql - 4张表 DDL

## Phase 5: Custom Metrics 后端

### 实体设计
1. `entity/CustomMetric.java` - 自定义指标（name/description/formula/metricType/refreshInterval/status/createdAt）
2. `entity/MetricComputation.java` - 指标计算（metricId/value/computedAt/dimensions）
3. `entity/MetricValue.java` - 指标值（metricId/timestamp/value/dimension）

### Repository
- CustomMetricRepository.java
- MetricComputationRepository.java
- MetricValueRepository.java

### Service
- CustomMetricService.java - 指标 CRUD + 计算

### Controller
- CustomMetricController.java - REST API /api/custom-metric/*

### SQL
- sql/v36.0-custom-metric.sql - 3张表 DDL

## 验收标准
1. mvn compile - DBUILD SUCCESS
2. 所有 SQL 文件可执行
3. 每个 Controller 有完整的 CRUD API

## 重要约束
- 实体必须用 @Entity, @Table, @Id, @GeneratedValue, @Column 等 JPA 注解
- 实体必须有显式 getter/setter（或用 @Data Lombok）
- Service 必须有 @Service 注解，Controller 必须有 @RestController
- 所有字段名用驼峰命名，数据库列名用下划线
