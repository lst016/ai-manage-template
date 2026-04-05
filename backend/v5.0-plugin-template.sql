-- V5.0 插件注册表和页面模板表 Schema
-- 执行方式:
--   docker exec aimanage-mysql mysql -u root -proot123 aimanage < v5.0-plugin-template.sql
-- 或通过 JDBC: jdbc:mysql://127.0.0.1:3307/aimanage

CREATE TABLE IF NOT EXISTS plugin_registry (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(100) NOT NULL UNIQUE,
    version VARCHAR(20),
    description VARCHAR(500),
    plugin_type VARCHAR(50),
    config_schema TEXT,
    enabled BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS page_template (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(50),
    description VARCHAR(500),
    thumbnail TEXT,
    config_snapshot LONGTEXT,
    datasource_snapshot LONGTEXT,
    tags VARCHAR(255),
    builtin BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 内置插件注册
INSERT IGNORE INTO plugin_registry (name, code, version, description, plugin_type, config_schema, enabled) VALUES
('富文本编辑器', 'rich-text-editor', '1.0.0', '支持富文本内容的编辑与预览', 'RICH_TEXT', '{"toolbar": ["bold","italic","underline"]}', TRUE),
('图片上传器', 'image-uploader', '1.0.0', '支持图片上传与预览', 'IMAGE_UPLOADER', '{"maxSize": 5242880, "accept": ["image/*"]}', TRUE);

-- 内置模板
INSERT IGNORE INTO page_template (name, code, category, description, tags, builtin, config_snapshot, datasource_snapshot) VALUES
('电商商品管理', 'ecommerce-product', 'ecommerce', '完整的商品管理页面，支持上下架、库存管理', '商品,库存,上下架', TRUE, '{}', '{}'),
('CRM客户管理', 'crm-customer', 'crm', '客户信息管理，支持跟进记录', '客户,跟进,CRM', TRUE, '{}', '{}'),
('OMS订单管理', 'oms-order', 'oms', '订单全流程管理，支持状态流转', '订单,OMS,状态流转', TRUE, '{}', '{}');
