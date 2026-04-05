-- =====================================================
-- V2.0 M2.1 多数据源切换支持
-- =====================================================
-- 支持：MySQL / PostgreSQL / SQL Server
-- 更新时间：2026-04-05

-- 数据源配置表增加类型字段（如果还没有）
-- 注意：ds_type 字段在 V1.0 可能已存在，此处仅添加缺失字段
ALTER TABLE datasource_config ADD COLUMN IF NOT EXISTS ds_type VARCHAR(20) DEFAULT 'mysql';

-- 更新现有记录的 ds_type（如果为 NULL）
UPDATE datasource_config SET ds_type = 'mysql' WHERE ds_type IS NULL;

-- 创建数据源配置表的注释（元数据）
COMMENT ON COLUMN datasource_config.ds_type IS '数据源类型: mysql, postgresql, sqlserver, oracle';

-- =====================================================
-- 多数据源驱动依赖（在 pom.xml 中已添加）
-- =====================================================
-- PostgreSQL:
-- <dependency>
--     <groupId>org.postgresql</groupId>
--     <artifactId>postgresql</artifactId>
-- </dependency>

-- SQLServer:
-- <dependency>
--     <groupId>com.microsoft.sqlserver</groupId>
--     <artifactId>mssql-jdbc</artifactId>
-- </dependency>

-- =====================================================
-- 多数据源连接 URL 格式参考
-- =====================================================
-- MySQL:
-- jdbc:mysql://host:3306/database?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true

-- PostgreSQL:
-- jdbc:postgresql://host:5432/database

-- SQL Server:
-- jdbc:sqlserver://host:1433;databaseName=database

-- Oracle:
-- jdbc:oracle:thin:@host:1521:database

-- =====================================================
-- 默认端口参考
-- =====================================================
-- MySQL: 3306
-- PostgreSQL: 5432
-- SQL Server: 1433
-- Oracle: 1521
