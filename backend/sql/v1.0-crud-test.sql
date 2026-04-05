-- ==============================================
-- M1.5 CRUD API 测试脚本
-- ==============================================

-- 假设存在 sys_user 表 (根据实际数据库结构调整)
-- 如果表不存在，请先创建：
-- CREATE TABLE IF NOT EXISTS sys_user (
--     id BIGINT AUTO_INCREMENT PRIMARY KEY,
--     username VARCHAR(50) NOT NULL,
--     password VARCHAR(100),
--     email VARCHAR(100),
--     status INT DEFAULT 1,
--     create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
--     update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
-- );

-- ==============================================
-- 1. 查询 sys_user 表
-- ==============================================
-- API: POST /api/crud/query
-- Body:
-- {
--     "tableName": "sys_user",
--     "page": 1,
--     "pageSize": 10
-- }

-- curl 命令:
curl -X POST http://localhost:8080/api/crud/query \
  -H "Content-Type: application/json" \
  -d '{"tableName":"sys_user","page":1,"pageSize":10}'


-- ==============================================
-- 2. 带条件的查询
-- ==============================================
-- 查询 status = 1 的用户
-- {
--     "tableName": "sys_user",
--     "conditions": [
--         {"field": "status", "operator": "eq", "value": 1}
--     ],
--     "page": 1,
--     "pageSize": 10
-- }

-- curl 命令:
curl -X POST http://localhost:8080/api/crud/query \
  -H "Content-Type: application/json" \
  -d '{"tableName":"sys_user","conditions":[{"field":"status","operator":"eq","value":1}],"page":1,"pageSize":10}'


-- ==============================================
-- 3. 日期范围查询测试
-- ==============================================
-- {
--     "tableName": "sys_user",
--     "conditions": [
--         {
--             "field": "createTime",
--             "operator": "dateRange",
--             "value": { "begin": "2024-01-01", "end": "2024-12-31" }
--         }
--     ]
-- }

-- curl 命令:
curl -X POST http://localhost:8080/api/crud/query \
  -H "Content-Type: application/json" \
  -d '{"tableName":"sys_user","conditions":[{"field":"createTime","operator":"dateRange","value":{"begin":"2024-01-01","end":"2024-12-31"}}]}'


-- ==============================================
-- 4. 新增一条数据
-- ==============================================
-- API: POST /api/crud/create
-- Body:
-- {
--     "tableName": "sys_user",
--     "data": {
--         "username": "testuser",
--         "password": "password123",
--         "email": "test@example.com",
--         "status": 1
--     }
-- }

-- curl 命令:
curl -X POST http://localhost:8080/api/crud/create \
  -H "Content-Type: application/json" \
  -d '{"tableName":"sys_user","data":{"username":"testuser","password":"password123","email":"test@example.com","status":1}}'


-- ==============================================
-- 5. 更新数据 (根据 id)
-- ==============================================
-- API: POST /api/crud/update
-- Body:
-- {
--     "tableName": "sys_user",
--     "data": {
--         "email": "newemail@example.com"
--     },
--     "conditions": [
--         {"field": "id", "operator": "eq", "value": 1}
--     ]
-- }

-- curl 命令:
curl -X POST http://localhost:8080/api/crud/update \
  -H "Content-Type: application/json" \
  -d '{"tableName":"sys_user","data":{"email":"newemail@example.com"},"conditions":[{"field":"id","operator":"eq","value":1}]}'


-- ==============================================
-- 6. 删除数据 (根据 id)
-- ==============================================
-- API: POST /api/crud/delete
-- Body:
-- {
--     "tableName": "sys_user",
--     "conditions": [
--         {"field": "id", "operator": "eq", "value": 1}
--     ]
-- }

-- curl 命令:
curl -X POST http://localhost:8080/api/crud/delete \
  -H "Content-Type: application/json" \
  -d '{"tableName":"sys_user","conditions":[{"field":"id","operator":"eq","value":1}]}'


-- ==============================================
-- 7. LIKE 模糊查询测试
-- ==============================================
-- {
--     "tableName": "sys_user",
--     "conditions": [
--         {"field": "username", "operator": "like", "value": "test"}
--     ]
-- }

-- curl 命令:
curl -X POST http://localhost:8080/api/crud/query \
  -H "Content-Type: application/json" \
  -d '{"tableName":"sys_user","conditions":[{"field":"username","operator":"like","value":"test"}]}'


-- ==============================================
-- 8. IN 查询测试
-- ==============================================
-- {
--     "tableName": "sys_user",
--     "conditions": [
--         {"field": "id", "operator": "in", "value": [1, 2, 3]}
--     ]
-- }

-- curl 命令:
curl -X POST http://localhost:8080/api/crud/query \
  -H "Content-Type: application/json" \
  -d '{"tableName":"sys_user","conditions":[{"field":"id","operator":"in","value":[1,2,3]}]}'


-- ==============================================
-- 9. 多条件组合查询
-- ==============================================
-- {
--     "tableName": "sys_user",
--     "conditions": [
--         {"field": "status", "operator": "eq", "value": 1},
--         {"field": "username", "operator": "like", "value": "admin"}
--     ],
--     "orders": [
--         {"field": "createTime", "direction": "desc"}
--     ]
-- }

-- curl 命令:
curl -X POST http://localhost:8080/api/crud/query \
  -H "Content-Type: application/json" \
  -d '{"tableName":"sys_user","conditions":[{"field":"status","operator":"eq","value":1},{"field":"username","operator":"like","value":"admin"}],"orders":[{"field":"createTime","direction":"desc"}]}'
