# AI Manage Template - 生产部署文档

> V4.0 生产化版本部署指南

## 环境要求

| 组件 | 最低版本 | 推荐版本 |
|------|---------|---------|
| Docker | 20.10+ | 24.0+ |
| Docker Compose | 2.0+ | 2.20+ |
| MySQL | 8.0 | 8.0 |
| Redis | 6.0 | 7.0 |
| JDK | 21 | 21 |
| Node.js | 18 | 20 |

---

## 快速部署（Docker Compose）

### 1. 下载项目
```bash
git clone <repo-url>
cd ai-manage-template
```

### 2. 配置环境变量
```bash
cp .env.example .env
# 编辑 .env 修改密码和端口
```

### 3. 一键启动
```bash
docker-compose up -d --build
```

### 4. 初始化数据库
```bash
# SQL 文件在 backend/sql/ 目录，按顺序执行：
docker exec -i ai-manage-mysql mysql -u root -p ai_manage < backend/sql/init.sql
docker exec -i ai-manage-mysql mysql -u root -p ai_manage < backend/sql/v3.0-m3.7-feedback.sql
docker exec -i ai-manage-mysql mysql -u root -p ai_manage < backend/sql/v4.0-tenant-rbac.sql
docker exec -i ai-manage-mysql mysql -u root -p ai_manage < backend/sql/v4.0-audit-log.sql
```

### 5. 验证服务
```bash
# 检查容器状态
docker-compose ps

# 检查健康状态
curl http://localhost:8081/api/health
curl http://localhost:5173
```

---

## 手动部署（开发/测试环境）

### 后端

```bash
cd backend

# 方式1: IDE 启动
# 直接运行 AiManageApplication.java

# 方式2: 命令行启动
mvn spring-boot:run

# 方式3: 打包启动
mvn package -DskipTests
java -jar target/aimanage-*.jar
```

**环境变量或 application.yml 配置：**
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3307/ai_manage?useUnicode=true&characterEncoding=utf8
    username: aimanage
    password: ai_manage_pass
  jpa:
    hibernate:
      ddl-auto: validate  # 生产用 validate，不自动建表
    show-sql: false
```

### 前端

```bash
cd frontend
pnpm install
pnpm dev        # 开发模式
pnpm build      # 生产构建
pnpm preview    # 预览构建结果
```

**环境变量：**
```bash
VITE_API_BASE_URL=http://localhost:8081
```

---

## 生产环境 Nginx 配置

```nginx
upstream backend {
    server 127.0.0.1:8081;
    keepalive 64;
}

upstream frontend {
    server 127.0.0.1:5173;
}

server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/cert.key;

    # 前端静态文件
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API 反向代理
    location /api/ {
        proxy_pass http://backend/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300;
    }

    # WebSocket 支持（如有）
    location /ws/ {
        proxy_pass http://backend/ws/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

---

## 数据库迁移

### 新增租户/RBAC 功能
```bash
# 1. 备份数据
mysqldump -u root -p ai_manage > backup_before_v4.sql

# 2. 执行 v4.0 SQL
mysql -u root -p ai_manage < backend/sql/v4.0-tenant-rbac.sql
mysql -u root -p ai_manage < backend/sql/v4.0-audit-log.sql
```

### 验证表结构
```sql
USE ai_manage;
SHOW TABLES LIKE 'sys_%';
-- 应该看到: sys_tenant, sys_role, sys_user_role, sys_permission,
--          sys_role_permission, sys_table_permission, sys_field_permission,
--          sys_dept, sys_audit_log
```

---

## 多租户隔离说明

### 租户上下文传递

前端请求时通过 Header 传递租户信息：
```
X-Tenant-ID: 1
X-User-ID: 100
X-Username: admin
X-Roles: SUPER_ADMIN,TENANT_ADMIN
```

后端 `TenantInterceptor` 自动解析并设置到 `TenantContext`。

### 权限级别
| 角色 | 数据范围 | 说明 |
|------|---------|------|
| SUPER_ADMIN | 全部 | 系统级，可管理所有租户 |
| TENANT_ADMIN | 本租户 | 租户管理员，管理本租户用户和配置 |
| OPERATOR | 本部门 | 按部门数据隔离 |
| VIEWER | 仅本人 | 只读访客 |

---

## 监控与日志

### 健康检查
```bash
curl http://localhost:8081/api/health
```

### 审计日志查看
```sql
SELECT * FROM sys_audit_log ORDER BY create_time DESC LIMIT 100;
```

### Docker 日志
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mysql
```

---

## 常见问题

### 1. 容器启动失败
```bash
# 查看详细日志
docker-compose up
docker-compose logs mysql
```

### 2. 数据库连接失败
```bash
# 检查 MySQL 是否就绪
docker exec -it ai-manage-mysql mysql -u root -p -e "SELECT 1"
```

### 3. 前端 502
检查 backend 是否正常：
```bash
curl http://localhost:8081/api/menu
```

---

## 更新部署

```bash
# 拉取最新代码
git pull

# 重新构建
docker-compose build --no-cache
docker-compose up -d

# 执行新的数据库迁移（如有）
```

---

*文档版本: V4.0 (2026-04-05)*
