# 后端编译错误修复计划

## 问题概述
后端 `mvn compile` 失败，多个文件引用了不存在的字段/方法/枚举。

## 问题详情

### 1. AiTaskService.java:48 - JsonProcessingException 未捕获
```java
task.setInputData(objectMapper.writeValueAsString(Map.of("template", template)));
```
**修复**: 用 try-catch 包裹

### 2. WorkflowExecutor.java - 多处引用不存在的字段/方法

根据 `WorkflowNode.java` 实体，实际字段为:
- `sortOrder` (不是 `positionY`, `positionX`)
- 无 `NodeType` 枚举（`nodeType` 是 String）
- `getNodeConfig()` (不是 `getConfig()`)
- 无 `getNextNodeId()` 方法
- 无 `NodeType.CONDITION` 等枚举常量

根据 `WorkflowNodeLog.java` 实体:
- `LogStatus` 是内部枚举（`RUNNING, SUCCESS, FAILED, SKIPPED`）
- 字段: `execution`(实体), `nodeName`, `nodeType`, `status`, `inputData`, `outputData`, `errorMessage`, `startTime`, `endTime`, `durationMs`
- 无 `setExecutionId()`, `setNodeId()`, `setStartedAt()`, `setCompletedAt()` 方法
- 有 `setExecution()`, `setStartTime()`, `setEndTime()` 方法

## 修复方案

### 修复1: AiTaskService.java
```java
// Line 48 - 用 try-catch
public AiTask createReportTask(String template) {
    AiTask task = new AiTask();
    task.setName("Report Generation - " + template);
    task.setTaskType("report.generate");
    try {
        task.setInputData(objectMapper.writeValueAsString(Map.of("template", template)));
    } catch (JsonProcessingException e) {
        task.setInputData("{\"template\": \"" + template + "\"}");
    }
    task.setStatus(AiTask.TaskStatus.PENDING);
    return aiTaskRepository.save(task);
}
```

### 修复2: WorkflowExecutor.java
需要重写以下方法使其与实体匹配:

**排序逻辑 (line 52-57)**:
- 当前: `a.getPositionY()`, `a.getPositionX()`
- 修复: 使用 `a.getSortOrder()`, `b.getSortOrder()`

**节点类型判断 (line 94)**:
- 当前: `WorkflowNode.NodeType.CONDITION`
- 修复: `"condition".equals(currentNode.getNodeType())`

**下一节点 (line 100-101)**:
- 当前: `currentNode.getNextNodeId()`
- 修复: 需要从 nodeConfig JSON 中解析 nextNodeId，或者直接从排序后的节点列表顺序取下一个

**创建日志 (line 132-141)**:
- 当前: `log.setExecutionId()`, `setNodeId()`, `setStartedAt()`, `getConfig()`
- 修复: `log.setExecution(execution)`, `log.setStartTime(LocalDateTime.now())`, `node.getNodeConfig()`

**日志状态 (line 79, 82, 137)**:
- 当前: `WorkflowNodeLog.LogStatus.SUCCESS` 等
- 修复: 枚举值 `WorkflowNodeLog.LogStatus.SUCCESS`

**评估条件 (line 321)**:
- 当前: `execution.getStatus().name()` - 可能需要确认 ExecutionStatus 枚举

## 实施步骤
1. 修复 AiTaskService.java
2. 重写 WorkflowExecutor.java 使其与现有实体匹配
3. 重新编译验证
4. 打包确认

## 验证
- `mvn compile` 无错误
- `mvn package` 生成 JAR
