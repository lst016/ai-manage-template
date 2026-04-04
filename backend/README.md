# AI Manage Backend

AI驱动的动态表格生成平台后端

## 技术栈

- Java 17
- Spring Boot 3.2.4
- Spring Data JPA + JdbcTemplate
- MySQL 8.0
- Oracle (可选)
- Spring AI (Qwen)
- Lombok

## 项目结构

```
backend/
├── src/main/java/com/aimanage/
│   ├── AiManageApplication.java     # 主启动类
│   ├── controller/
│   │   ├── Result.java              # 统一响应
│   │   ├── UserController.java       # 用户管理 CRUD
│   │   ├── DynamicController.java    # 动态表格 API
│   │   └── AiChatController.java     # AI 聊天 API
│   ├── service/
│   │   ├── UserService.java
│   │   ├── DynamicTableService.java  # 动态表格核心逻辑
│   │   └── AiChatService.java        # AI 聊天核心逻辑
│   ├── repository/
│   │   ├── UserRepository.java
│   │   └── UserProfileRepository.java
│   ├── entity/
│   │   ├── User.java
│   │   └── UserProfile.java
│   └── dto/
│       ├── UserDTO.java
│       ├── UserProfileDTO.java
│       ├── TableConfigDTO.java       # 动态表格配置
│       ├── DynamicQueryRequest.java   # 动态查询请求
│       ├── DynamicQueryResponse.java  # 动态查询响应
│       ├── NaturalQueryRequest.java   # 自然语言查询请求
│       ├── NaturalQueryResponse.java # 自然语言查询响应
│       ├── ChatRequest.java
│       └── ChatResponse.java
├── sql/
│   └── init.sql                      # 初始化脚本 + 测试数据
├── docker-compose.yml                # Docker 测试环境
└── pom.xml
```

## API 接口

### 统一响应格式

```json
{
    "code": 0,           // 0=成功，-1=失败
    "message": "success",
    "data": { ... }      // 数据
}
```

---

### 1. 动态表格 API

#### 获取所有表
```
GET /api/dynamic/tables
```

**响应：**
```json
["sys_user", "sys_user_profile", "sys_role", ...]
```

#### 获取表配置
```
GET /api/dynamic/config/{tableName}
```

**响应：**
```json
{
    "code": 0,
    "data": {
        "searchColumns": [
            {"title": "用户名", "field": "username", "type": "input"},
            {"title": "状态", "field": "status", "type": "select"},
            {"title": "创建时间", "field": "create_time", "type": "dateRange"}
        ],
        "tableColumns": [
            {"title": "ID", "field": "id", "dataType": "number", "copyable": true},
            {"title": "用户名", "field": "username", "dataType": "text"},
            {"title": "邮箱", "field": "email", "dataType": "text"},
            {"title": "状态", "field": "status", "dataType": "number"},
            {"title": "创建时间", "field": "create_time", "dataType": "dateTime"}
        ]
    }
}
```

#### 动态查询数据
```
POST /api/dynamic/query
Content-Type: application/json

{
    "tableName": "sys_user",
    "conditions": [
        {"field": "status", "operator": "eq", "value": 1},
        {"field": "username", "operator": "like", "value": "admin"}
    ],
    "orders": [
        {"field": "create_time", "direction": "desc"}
    ],
    "page": 1,
    "pageSize": 25
}
```

**响应：**
```json
{
    "code": 0,
    "data": {
        "dataList": [
            {"id": 1, "username": "admin", "email": "admin@example.com", "status": 1, "create_time": "2024-01-01 10:00:00"}
        ],
        "total": 100,
        "current": 1,
        "pageSize": 25
    }
}
```

**操作符说明：**
| operator | 说明 | 示例 |
|----------|------|------|
| eq | 等于 | `{"field": "status", "operator": "eq", "value": 1}` |
| ne | 不等于 | `{"field": "status", "operator": "ne", "value": 0}` |
| like | 模糊匹配 | `{"field": "username", "operator": "like", "value": "admin"}` |
| gt | 大于 | `{"field": "age", "operator": "gt", "value": 18}` |
| lt | 小于 | `{"field": "age", "operator": "lt", "value": 30}` |
| gte | 大于等于 | `{"field": "age", "operator": "gte", "value": 18}` |
| lte | 小于等于 | `{"field": "age", "operator": "lte", "value": 30}` |
| in | IN查询 | `{"field": "id", "operator": "in", "value": [1,2,3]}` |
| between | 范围查询 | `{"field": "create_time", "operator": "between", "value": ["2024-01-01", "2024-12-31"]}` |

---

### 2. AI 聊天 API

#### 自然语言转查询
```
POST /api/ai/natural-query
Content-Type: application/json

{
    "message": "显示最近7天创建的用户，按用户名排序",
    "tableName": "sys_user",
    "sessionId": "session-001"
}
```

**响应：**
```json
{
    "code": 0,
    "data": {
        "message": "已为您查询最近7天创建的用户，按用户名升序排列",
        "type": "query_conditions",
        "conditions": [
            {"field": "create_time", "operator": "gte", "value": "2024-01-15"}
        ],
        "orders": [
            {"field": "username", "direction": "asc"}
        ],
        "tableConfig": {
            "searchColumns": [...],
            "tableColumns": [...]
        },
        "data": {
            "dataList": [...],
            "total": 25
        }
    }
}
```

#### 分析数据
```
POST /api/ai/analyze
Content-Type: application/json

{
    "message": "分析这些用户的年龄分布",
    "tableName": "sys_user",
    "conditions": []
}
```

**响应：**
```json
{
    "code": 0,
    "data": {
        "message": "## 数据概况\n共 100 条用户记录...\n\n## 异常发现\n... \n\n## 建议\n...",
        "type": "analysis"
    }
}
```

#### 推荐问题
```
GET /api/ai/suggestions/{tableName}
```

**响应：**
```json
["显示所有数据", "显示最近7天的记录", "按创建时间降序排列", "显示状态为启用的记录"]
```

---

### 3. 用户管理 API

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/users | 用户列表 |
| GET | /api/users/{id}/detail | 用户详情 |
| POST | /api/users | 创建用户 |
| PUT | /api/users/{id} | 更新用户 |
| DELETE | /api/users/{id} | 删除用户 |

---

## 快速开始

### 1. 启动测试数据库

```bash
cd backend
docker-compose up -d mysql-test
```

### 2. 配置 API Key

在 `application.yml` 中配置 Qwen API Key：

```yaml
spring:
  ai:
    qwen:
      api-key: your-qwen-api-key
```

### 3. 启动后端

```bash
cd backend
./mvnw spring-boot:run
```

或使用 IDE 打开运行 `AiManageApplication.java`

### 4. 验证

- 用户列表：http://localhost:8081/api/users
- 表列表：http://localhost:8081/api/dynamic/tables
- 表配置：http://localhost:8081/api/dynamic/config/sys_user

---

## 前端集成

### 动态表格组件使用

```tsx
import { useState, useEffect } from 'react'
import request from '@/request'

// 动态表格页面
function DynamicTablePage({ tableName }) {
    const [config, setConfig] = useState(null)
    const [data, setData] = useState([])
    
    useEffect(() => {
        // 获取表配置
        request.get(`/dynamic/config/${tableName}`).then(res => {
            setConfig(res.data)
        })
    }, [tableName])
    
    if (!config) return <div>加载中...</div>
    
    return (
        <CrudTable
            searchColumns={config.searchColumns}
            tableColumns={config.tableColumns}
            requestPath={`/dynamic/query/${tableName}`}
        />
    )
}
```

---

## 数据库

### MySQL

```bash
# 启动
docker-compose up -d mysql-test

# 连接
mysql -h localhost -P 3307 -u root -proot123
```

### Oracle (可选)

```bash
# 启动
docker-compose up -d oracle-test
```

---

## License

MIT
