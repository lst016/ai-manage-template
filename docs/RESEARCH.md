# ai-manage-template 智能配置平台调研报告

## 调研日期
2026-04-05

---

## 1. 低代码/配置驱动 UI

### 1.1 方案一：amis（百度）

**推荐指数**: ⭐⭐⭐⭐⭐

**参考项目**:
- GitHub: https://github.com/baidu/amis
- Star: 18.9k | Fork: 2.7k
- 文档: https://baidu.github.io/amis/docs/

**如何实现「配置 → 页面」**:
amis 通过 JSON 配置驱动渲染引擎，核心原理：
```json
{
  "type": "page",
  "body": {
    "type": "form",
    "api": "/api/save",
    "body": [
      {"type": "input-text", "name": "name", "label": "姓名"},
      {"type": "select", "name": "role", "options": ["Admin", "User"]}
    ]
  }
}
```

**是否支持运行时动态修改配置**:
- ✅ **完全支持** - 可通过 API 获取配置 JSON，渲染引擎实时响应变更
- 支持远程配置加载：`scope.fetch('xxx.json')`
- 支持配置版本管理和热更新

**优点**:
1. 配置即页面，无需编写前端代码
2. 内置丰富的表单、表格、列表组件
3. 支持 CRUD 组件（CRUD 表格可直接配置数据源）
4. 可视化编辑器（amis-editor）
5. 支持 JSON Schema 规范

**缺点**:
1. 样式定制受限于内置主题
2. 复杂交互需要编写自定义组件
3. 与 React/Vue 生态集成需要额外适配

**契合度**: **95%** - 最核心的「配置驱动页面」需求完美匹配

---

### 1.2 方案二：formily（阿里巴巴）

**推荐指数**: ⭐⭐⭐⭐

**参考项目**:
- GitHub: https://github.com/alibaba/formily
- Star: 12.7k | Fork: 1.6k

**核心特性**:
- JSON Schema 驱动的表单渲染
- 支持 React/Vue 2/Vue 3 多端
- 高性能：基于 Proxy 的响应式追踪

**如何实现「配置 → 页面」**:
```json
{
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "x-component": "Input",
      "x-component-props": { "placeholder": "请输入" }
    }
  }
}
```

**是否支持运行时动态修改配置**:
- ✅ 支持，但需要自行实现配置加载和状态同步

**优点**:
1. 更贴近标准 JSON Schema
2. 响应式性能优秀
3. 表单校验能力强
4. 设计器生态完善（formily-designable）

**缺点**:
1. 文档中文支持较少
2. 社区活跃度比 amis 低
3. 主要聚焦表单，不包含完整页面组件

**契合度**: **80%** - 表单部分优秀，但缺少完整的页面/表格组件

---

### 1.3 方案三：react-jsonschema-form

**推荐指数**: ⭐⭐⭐

**参考项目**:
- GitHub: https://github.com/rjsf-team/react-jsonschema-form
- Star: 16k | Fork: 2.4k

**核心特性**:
- 最标准的 JSON Schema 表单实现
- Bootstrap/Tailwind/Material UI 等多主题支持
- 丰富的插件生态

**是否支持运行时动态修改配置**:
- ⚠️ 受限 - schema 变更需要重新渲染整个表单
- 需要配合状态管理实现动态 schema 切换

**优点**:
1. 完全遵循 JSON Schema 规范
2. 主题系统灵活
3. 体积小，依赖少

**缺点**:
1. 功能相对基础，不含 CRUD/表格等复杂组件
2. 动态 schema 支持不够原生
3. 需要大量二次开发才能满足项目需求

**契合度**: **50%** - 适合作为底层表单渲染层，不适合作为核心方案

---

## 2. 通用 CRUD API 设计

### 2.1 方案一：MyBatis-Plus

**推荐指数**: ⭐⭐⭐⭐⭐

**参考项目**:
- GitHub: https://github.com/baomidou/mybatis-plus
- Star: 21k | 文档: https://baomidou.com/

**核心能力**:

| 特性 | 说明 |
|------|------|
| BaseMapper | 通用 CRUD 无需编写 SQL |
| IService | 通用 Service 层封装 |
| LambdaQueryWrapper | 链式查询条件构建 |
| 动态表名插件 | 运行时切换表 |
| 分页插件 | 高性能分页查询 |

**通用 CRUD 实现示例**:
```java
// 通用 Mapper（无需写 SQL）
public interface UserMapper extends BaseMapper<User> {}

// 通用 Service
public interface UserService extends IService<User> {}

// 动态条件查询
lambdaQuery()
    .like(name, keyword)
    .eq(status, 1)
    .orderByDesc(createTime)
    .page(page);
```

**配置表驱动方案**:
```java
// 动态表名处理器
public class DynamicTableNameInnerInterceptor implements InnerInterceptor {
    @Override
    public void beforeParse(ParsedTable metaTable, TableNameParser.Context context) {
        // 根据配置动态切换表名
        String tableName = getTableNameFromConfig(context.getTableName());
        context.setTableName(tableName);
    }
}
```

**优点**:
1. 非侵入式增强，不影响原有 MyBatis 逻辑
2. 内置 CRUD 功能完备
3. 支持 Lambda 表达式，类型安全
4. 插件机制强大（分页、逻辑删除、多租户等）
5. 活跃社区，持续更新

**缺点**:
1. 依赖 MyBatis，不支持其他数据库直接使用
2. 复杂查询仍需手写 SQL
3. 动态表名功能有限，多租户场景需企业版

**契合度**: **90%** - 通用 CRUD 能力完美满足，配合动态表名插件可实现配置驱动

---

### 2.2 方案二：Spring Data JPA + Specifications

**推荐指数**: ⭐⭐⭐⭐

**参考项目**:
- 官方文档: https://docs.spring.io/spring-data/jpa/reference/jpa/specifications.html

**核心能力**:

| 特性 | 说明 |
|------|------|
| JpaRepository | 通用 CRUD |
| JpaSpecificationExecutor | 动态查询 |
| @Query | 自定义 SQL |
| Example | 按实例查询 |

**动态查询实现**:
```java
// 定义查询规格
public class UserSpecification {
    public static Specification<User> search(String keyword) {
        return (root, query, cb) -> {
            Predicate p1 = cb.like(root.get("name"), "%" + keyword + "%");
            Predicate p2 = cb.equal(root.get("status"), 1);
            return cb.and(p1, p2);
        };
    }
}

// 使用
repository.findAll(UserSpecification.search("张三"), PageRequest.of(0, 10));
```

**配置驱动方案**:
```java
// 将配置转换为 Specification
public Specification<T> buildSpec(EntityConfig config) {
    Specification<T> spec = Specification.where(null);
    for (FieldConfig fc : config.getFields()) {
        if (fc.getFilterable()) {
            spec = spec.and((root, query, cb) -> 
                cb.equal(root.get(fc.getName()), fc.getValue())
            );
        }
    }
    return spec;
}
```

**优点**:
1. 零 SQL，纯粹面向对象
2. 天然支持 Specification 组合
3. 与 Spring Boot 无缝集成
4. 支持多数据源、分库分表（ShardingSphere-JDBC）

**缺点**:
1. 复杂查询表达能力有限
2. 性能调优不如 MyBatis 直观
3. 实体与数据库耦合度高

**契合度**: **75%** - 适合快速开发，但复杂场景需要手写 SQL

---

### 2.3 方案三：Spring Data JDBC + QueryDSL

**推荐指数**: ⭐⭐⭐

**参考项目**:
- Spring Data JDBC: https://github.com/spring-projects/spring-data-jdbc
- QueryDSL: https://github.com/querydsl/querydsl

**特点**:
- 更轻量的 ORM（无一级缓存、无延迟加载）
- QueryDSL 提供类型安全的 SQL-like API

**契合度**: **60%** - 适合微服务场景，但生态不如 MyBatis-Plus 完善

---

## 3. AI + 代码生成

### 3.1 Claude Code 插件架构

**推荐指数**: ⭐⭐⭐⭐⭐

**参考项目**:
- Claude Code Skills: https://docs.anthropic.com/claude-code/docs/tooling
- GitHub: https://github.com/anthropics/claude-code

**核心特性**:

| 能力 | 说明 |
|------|------|
| Skills | 预定义工作流脚本 |
| Hooks | 事件钩子（pre/post command）|
| MCP 集成 | Model Context Protocol |
| 插件系统 | 扩展工具能力 |

**使用方式**:
```bash
# 安装 skill
claude code skills install coding-agent

# 在对话中调用
@skill coding-agent
```

**与本项目结合**:
- 用户描述需求 → AI 解析 → 修改配置 JSON
- 配置变更触发代码生成/更新

**优点**:
1. 插件生态成熟
2. 支持多语言代码生成
3. 可自定义工作流

**缺点**:
1. 主要是 CLI 工具，API 集成有限
2. 需要本地运行

**契合度**: **85%** - 适合 AI 驱动的配置修改场景

---

### 3.2 Cursor AI 集成

**推荐指数**: ⭐⭐⭐⭐

**参考项目**:
- 官网: https://cursor.com
- Composer 模式: 支持多文件生成

**特点**:
- AI 对话式代码编辑
- 支持全项目上下文理解
- Rules 功能：自定义代码规范

**契合度**: **80%** - 适合开发阶段，但运行时集成有限

---

### 3.3 AI + 低代码平台案例

**参考项目**:

| 平台 | 说明 |
|------|------|
| NocoBase | 开源无代码平台，支持 AI 扩展 |
| Appsmith | 低代码平台，支持自定义 JS |
| ToolJet | 开源低代码，支持 AI 集成 |

**NocoBase 案例**:
- GitHub: https://github.com/nocobase/nocobase
- Star: 8k+
- 特点：插件化架构，可扩展

**契合度**: **70%** - 可参考其 AI 集成思路

---

## 4. 可插拔插件架构

### 4.1 前端：Module Federation（Webpack 5）

**推荐指数**: ⭐⭐⭐⭐⭐

**参考项目**:
- 官方文档: https://webpack.js.org/concepts/module-federation/
- 中文指南: https://module-federera.io/

**核心原理**:
```javascript
// host 应用的 webpack.config.js
new ModuleFederationPlugin({
  name: 'host',
  remotes: {
    remoteApp: 'remoteApp@http://localhost:3001/remoteEntry.js',
  },
  shared: { react: { singleton: true } },
});

// remote 应用的 webpack.config.js
new ModuleFederationPlugin({
  name: 'remoteApp',
  filename: 'remoteEntry.js',
  exposes: {
    './CRUDTable': './src/CRUDTable',
    './FormBuilder': './src/FormBuilder',
  },
  shared: { react: { singleton: true } },
});
```

**优点**:
1. 运行时加载，无需重编译主应用
2. 独立部署，各模块独立版本
3. 共享依赖，按需加载
4. 适合多团队协作

**缺点**:
1. 配置复杂
2. 样式隔离需要额外处理
3. 调试成本高

**契合度**: **90%** - 完美支持「预制 + 自定义扩展」需求

---

### 4.2 前端：EMP Plugin System

**推荐指数**: ⭐⭐⭐⭐

**参考项目**:
- GitHub: https://github.com/efoxTeam/emp
- 基于 Module Federation 的增强方案

**特点**:
- 更友好的配置 API
- 内置微前端治理能力
- 支持 Vue/React 混合

**契合度**: **85%** - 简化 Module Federation 使用

---

### 4.3 后端：Java SPI (ServiceLoader)

**推荐指数**: ⭐⭐⭐⭐

**参考项目**:
- 官方文档: https://docs.oracle.com/javase/tutorial/ext/basics/spi.html
- Baeldung 指南: https://www.baeldung.com/java-spi

**核心原理**:

```
// 1. 定义 SPI 接口
public interface Plugin {
    void execute(Context context);
}

// 2. 实现插件（在独立模块中）
public class CustomCRUDPlugin implements Plugin {
    @Override
    public void execute(Context context) {
        // 自定义业务逻辑
    }
}

// 3. 在 META-INF/services 注册
// 文件: META-INF/services/com.example.Plugin
// 内容: com.example.impl.CustomCRUDPlugin

// 4. 加载插件
ServiceLoader<Plugin> loader = ServiceLoader.load(Plugin.class);
for (Plugin plugin : loader) {
    plugin.execute(context);
}
```

**优点**:
1. JDK 原生支持，无需额外依赖
2. 解耦核心与扩展
3. 支持动态加载

**缺点**:
1. 不支持非同名类加载
2. 插件版本管理需要自行实现
3. 缺少生命周期管理

**契合度**: **80%** - 适合后端模块化设计

---

### 4.4 后端：Spring Boot Starter 自动装配

**推荐指数**: ⭐⭐⭐⭐⭐

**参考项目**:
- Spring Boot 自动装配: https://docs.spring.io/spring-boot/reference/features/developing-auto-configuration.html

**核心原理**:
```java
// 1. 定义配置属性
@ConfigurationProperties("app.crud")
public class CrudProperties {
    private boolean enabled = true;
    private List<String> allowedTables;
}

// 2. 实现自动配置
@Configuration
@ConditionalOnClass(CrudService.class)
@EnableConfigurationProperties(CrudProperties.class)
public class CrudAutoConfiguration {
    @Bean
    @ConditionalOnMissingBean
    public CrudService crudService(CrudProperties props) {
        return new CrudService(props);
    }
}

// 3. 在 spring.factories 注册
// org.springframework.boot.autoconfigure.EnableAutoConfiguration=\
// com.example.CrudAutoConfiguration
```

**优点**:
1. 与 Spring Boot 无缝集成
2. 支持条件装配
3. 生态完善

**缺点**:
1. 需要遵循 Spring 规范
2. 插件隔离性不如 SPI

**契合度**: **95%** - 最适合 Spring Boot 项目的插件方案

---

## 5. 技术选型建议

### 5.1 核心技术栈

| 层级 | 推荐方案 | 备选方案 |
|------|----------|----------|
| **前端 UI 框架** | amis | formily |
| **前端微前端** | Module Federation | EMP |
| **后端框架** | Spring Boot | - |
| **ORM** | MyBatis-Plus | Spring Data JPA |
| **AI 集成** | Claude Code SDK | OpenAI API |
| **插件机制** | Spring Boot Starter + SPI | - |

### 5.2 架构设计

```
┌─────────────────────────────────────────────────────────────┐
│                      AI Layer                               │
│  (Claude API / 本地模型) - 自然语言解析 → 配置变更           │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                   Configuration Layer                       │
│  页面配置 | 字段配置 | 权限配置 | 校验配置                    │
│  (存储在后端，支持版本管理)                                   │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────┐              ┌──────────────────────────┐
│    Frontend      │              │        Backend            │
│  ┌────────────┐  │              │  ┌────────────────────┐  │
│  │amis渲染引擎│  │   API        │  │ MyBatis-Plus CRUD  │  │
│  │(配置驱动)  │←─┼──────────────┼─→│ (通用+可扩展)       │  │
│  └────────────┘  │              │  └────────────────────┘  │
│  ┌────────────┐  │              │  ┌────────────────────┐  │
│  │Module      │  │              │  │ Plugin System       │  │
│  │Federation  │  │              │  │ (预制+自定义)       │  │
│  └────────────┘  │              │  └────────────────────┘  │
└──────────────────┘              └──────────────────────────┘
```

### 5.3 关键设计决策

#### 1. 配置驱动 UI（amis）
- 使用 amis 作为前端渲染引擎
- 配置存储在数据库，支持版本管理
- AI 解析自然语言后修改配置 JSON

#### 2. 通用 CRUD（MyBatis-Plus）
- 使用 BaseMapper 实现通用 CRUD
- 自定义查询通过 QueryWrapper 构建
- 动态表名支持多租户/数据隔离

#### 3. AI 配置修改
- 用户输入自然语言需求
- LLM 解析意图，生成配置变更
- 变更写入数据库，amis 实时重新渲染

#### 4. 插件架构
- **预制功能**: MyBatis-Plus CRUD + amis 组件库
- **自定义扩展**: 
  - 前端: Module Federation 加载远程模块
  - 后端: Spring Boot Starter 插件

### 5.4 实施路线图

| Phase | 内容 | 产出 |
|-------|------|------|
| 1 | 基础框架搭建 | Spring Boot + amis + MyBatis-Plus |
| 2 | 通用 CRUD API | 动态表名/字段的 CRUD |
| 3 | 配置持久化 | 配置表 + 版本管理 |
| 4 | AI 集成 | 自然语言 → 配置变更 |
| 5 | 插件系统 | Module Federation + SPI |

---

## 6. 参考资源

### 开源项目
- [amis](https://github.com/baidu/amis) - 18.9k stars 低代码框架
- [MyBatis-Plus](https://github.com/baomidou/mybatis-plus) - 21k stars ORM 增强
- [formily](https://github.com/alibaba/formily) - 12.7k stars 表单方案
- [NocoBase](https://github.com/nocobase/nocobase) - 8k stars 无代码平台
- [Module Federation](https://webpack.js.org/concepts/module-federation/) - 微前端方案

### 文章
- [MyBatis-Plus 动态表名](https://baomidou.com/plugins/dynamic-table-name/)
- [Spring Data JPA Specifications](https://www.baeldung.com/spring-data-jpa-query-arbitrary-and-clauses)
- [Java SPI 详解](https://www.baeldung.com/java-spi)
- [Claude Code Plugins](https://aiskill.market/blog/claude-code-plugin-development)

---

*调研完成 | 2026-04-05*
