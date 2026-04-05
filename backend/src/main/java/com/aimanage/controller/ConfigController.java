package com.aimanage.controller;

import com.aimanage.dto.ColumnDTO;
import com.aimanage.dto.DataSourceDTO;
import com.aimanage.dto.PageConfigDTO;
import com.aimanage.dto.PageConfigHistoryDTO;
import com.aimanage.dto.PageConfigExportDTO;
import com.aimanage.dto.ConfigExportDTO;
import com.aimanage.dto.ConfigRecommendDTO;
import com.aimanage.dto.TableDTO;
import com.aimanage.dto.TableRelationDTO;
import com.aimanage.entity.DataSourceConfig;
import com.aimanage.entity.PageConfig;
import com.aimanage.entity.PageConfigVersion;
import com.aimanage.entity.TableRelation;
import com.aimanage.service.ConfigService;
import com.aimanage.service.ConfigRecommendService;
import com.aimanage.service.DataSourceService;
import org.springframework.beans.BeanUtils;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/config")
@CrossOrigin(origins = "*")
public class ConfigController {
    
    private final ConfigService configService;
    private final DataSourceService dataSourceService;
    private final ConfigRecommendService recommendService;
    
    public ConfigController(ConfigService configService, DataSourceService dataSourceService, ConfigRecommendService recommendService) {
        this.configService = configService;
        this.dataSourceService = dataSourceService;
        this.recommendService = recommendService;
    }
    
    // ==================== 数据源 CRUD ====================
    
    /**
     * 获取所有数据源
     */
    @GetMapping("/datasources")
    public Result<List<DataSourceDTO>> getDataSources() {
        try {
            List<DataSourceConfig> configs = configService.getDataSources();
            List<DataSourceDTO> dtos = configs.stream()
                .map(this::toDataSourceDTO)
                .collect(Collectors.toList());
            return Result.success(dtos);
        } catch (Exception e) {
            return Result.error("获取数据源列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 创建数据源
     */
    @PostMapping("/datasource")
    public Result<Long> createDataSource(@RequestBody DataSourceDTO dto) {
        try {
            DataSourceConfig config = new DataSourceConfig();
            BeanUtils.copyProperties(dto, config);
            DataSourceConfig created = configService.createDataSource(config);
            return Result.success(created.getId());
        } catch (Exception e) {
            return Result.error("创建数据源失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取单个数据源
     */
    @GetMapping("/datasource/{id}")
    public Result<DataSourceDTO> getDataSource(@PathVariable Long id) {
        try {
            return configService.getDataSourceById(id)
                .map(config -> Result.success(toDataSourceDTO(config)))
                .orElse(Result.error("数据源不存在"));
        } catch (Exception e) {
            return Result.error("获取数据源失败: " + e.getMessage());
        }
    }
    
    /**
     * 更新数据源
     */
    @PutMapping("/datasource/{id}")
    public Result updateDataSource(@PathVariable Long id, @RequestBody DataSourceDTO dto) {
        try {
            DataSourceConfig newConfig = new DataSourceConfig();
            BeanUtils.copyProperties(dto, newConfig);
            configService.updateDataSource(id, newConfig);
            // 清除缓存，强制重新创建连接
            dataSourceService.clearCache(id);
            return Result.success(null);
        } catch (Exception e) {
            return Result.error("更新数据源失败: " + e.getMessage());
        }
    }
    
    /**
     * 删除数据源
     */
    @DeleteMapping("/datasource/{id}")
    public Result deleteDataSource(@PathVariable Long id) {
        try {
            dataSourceService.clearCache(id);
            configService.deleteDataSource(id);
            return Result.success(null);
        } catch (Exception e) {
            return Result.error("删除数据源失败: " + e.getMessage());
        }
    }
    
    /**
     * 测试数据源连接
     */
    @PostMapping("/datasource/test")
    public Result<Boolean> testConnection(@RequestBody DataSourceDTO dto) {
        try {
            boolean success = dataSourceService.testConnection(dto);
            if (success) {
                return Result.success(true);
            } else {
                return Result.error("连接失败");
            }
        } catch (Exception e) {
            return Result.error("连接测试异常: " + e.getMessage());
        }
    }
    
    // ==================== 表和列操作 ====================
    
    /**
     * 获取数据源下的表列表
     */
    @GetMapping("/tables/{dsId}")
    public Result<List<TableDTO>> getTables(@PathVariable Long dsId) {
        try {
            List<TableDTO> tables = dataSourceService.getTables(dsId);
            return Result.success(tables);
        } catch (Exception e) {
            return Result.error("获取表列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取表的所有列
     */
    @GetMapping("/columns/{dsId}/{tableName}")
    public Result<List<ColumnDTO>> getColumns(@PathVariable Long dsId, @PathVariable String tableName) {
        try {
            List<ColumnDTO> columns = dataSourceService.getColumns(dsId, tableName);
            return Result.success(columns);
        } catch (Exception e) {
            return Result.error("获取列信息失败: " + e.getMessage());
        }
    }
    
    // ==================== 页面配置 CRUD ====================
    
    /**
     * 获取所有页面配置
     */
    @GetMapping("/pages")
    public Result<List<PageConfig>> getPages() {
        try {
            List<PageConfig> pages = configService.getPages();
            return Result.success(pages);
        } catch (Exception e) {
            return Result.error("获取页面配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取单个页面配置
     */
    @GetMapping("/page/{pageKey}")
    public Result<PageConfigDTO> getPage(@PathVariable String pageKey) {
        try {
            return configService.getPageByKey(pageKey)
                .map(dto -> Result.success(dto))
                .orElse(Result.error("页面配置不存在"));
        } catch (Exception e) {
            return Result.error("获取页面配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 创建页面配置
     */
    @PostMapping("/page")
    public Result<Long> createPage(@RequestBody PageConfigDTO dto) {
        try {
            PageConfig created = configService.createPage(dto);
            return Result.success(created.getId());
        } catch (Exception e) {
            return Result.error("创建页面配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 更新页面配置
     */
    @PutMapping("/page/{pageKey}")
    public Result updatePage(@PathVariable String pageKey, @RequestBody PageConfigDTO dto) {
        try {
            configService.updatePage(pageKey, dto);
            return Result.success(null);
        } catch (Exception e) {
            return Result.error("更新页面配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 删除页面配置
     */
    @DeleteMapping("/page/{pageKey}")
    public Result deletePage(@PathVariable String pageKey) {
        try {
            configService.deletePage(pageKey);
            return Result.success(null);
        } catch (Exception e) {
            return Result.error("删除页面配置失败: " + e.getMessage());
        }
    }
    
    // ==================== 配置版本历史 + 导入导出 ====================
    
    /**
     * 获取配置版本历史
     */
    @GetMapping("/page/{pageKey}/history")
    public Result<List<PageConfigHistoryDTO>> getPageHistory(@PathVariable String pageKey) {
        try {
            List<PageConfigHistoryDTO> history = configService.getPageHistory(pageKey);
            return Result.success(history);
        } catch (Exception e) {
            return Result.error("获取配置历史失败: " + e.getMessage());
        }
    }
    
    /**
     * 回滚到指定版本
     */
    @PostMapping("/page/{pageKey}/rollback/{version}")
    public Result<Boolean> rollbackPage(@PathVariable String pageKey, @PathVariable Integer version) {
        try {
            configService.rollbackPage(pageKey, version);
            return Result.success(true);
        } catch (Exception e) {
            return Result.error("回滚配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 导出配置
     */
    @GetMapping("/page/{pageKey}/export")
    public Result<PageConfigExportDTO> exportPage(@PathVariable String pageKey) {
        try {
            PageConfigExportDTO export = configService.exportPage(pageKey);
            return Result.success(export);
        } catch (Exception e) {
            return Result.error("导出配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 导入配置
     */
    @PostMapping("/page/import")
    public Result<Long> importPage(@RequestBody PageConfigExportDTO importData) {
        try {
            Long id = configService.importPage(importData);
            return Result.success(id);
        } catch (Exception e) {
            return Result.error("导入配置失败: " + e.getMessage());
        }
    }
    
    // ==================== V3.8 新增：page_config_version 表 API ====================
    
    /**
     * 获取版本历史列表（基于 page_config_version 表）
     */
    @GetMapping("/versions/{pageKey}")
    public Result<List<PageConfigVersion>> getVersionHistory(@PathVariable String pageKey) {
        try {
            List<PageConfigVersion> versions = configService.getVersionHistory(pageKey);
            return Result.success(versions);
        } catch (Exception e) {
            return Result.error("获取版本历史失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取指定版本详情
     */
    @GetMapping("/versions/{pageKey}/{version}")
    public Result<PageConfigVersion> getVersionDetail(@PathVariable String pageKey, @PathVariable Integer version) {
        try {
            return configService.getVersionDetail(pageKey, version)
                .map(v -> Result.success(v))
                .orElse(Result.error("版本不存在"));
        } catch (Exception e) {
            return Result.error("获取版本详情失败: " + e.getMessage());
        }
    }
    
    /**
     * 回滚到指定版本（基于 page_config_version 表）
     */
    @PostMapping("/versions/{pageKey}/{version}/rollback")
    public Result<Boolean> rollbackToVersion(@PathVariable String pageKey, @PathVariable Integer version) {
        try {
            configService.rollbackToVersion(pageKey, version, "system");
            return Result.success(true);
        } catch (Exception e) {
            return Result.error("回滚失败: " + e.getMessage());
        }
    }
    
    /**
     * AI 配置推荐
     */
    @GetMapping("/recommend/{pageKey}")
    public Result<ConfigRecommendDTO> getRecommend(@PathVariable String pageKey) {
        try {
            ConfigRecommendDTO recommend = recommendService.getRecommend(pageKey);
            return Result.success(recommend);
        } catch (Exception e) {
            return Result.error("获取推荐失败: " + e.getMessage());
        }
    }
    
    // ==================== 表关联操作 ====================
    
    /**
     * 获取指定表的关联关系
     */
    @GetMapping("/relations/{dsId}/{tableName}")
    public Result<List<TableRelationDTO>> getTableRelations(
            @PathVariable Long dsId,
            @PathVariable String tableName) {
        try {
            List<TableRelation> relations = configService.getTableRelations(dsId, tableName);
            List<TableRelationDTO> dtos = relations.stream().map(TableRelationDTO::fromEntity).collect(Collectors.toList());
            return Result.success(dtos);
        } catch (Exception e) {
            return Result.error("获取表关联关系失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取数据源下的所有表关联关系
     */
    @GetMapping("/relations/{dsId}")
    public Result<List<TableRelationDTO>> getAllTableRelations(@PathVariable Long dsId) {
        try {
            List<TableRelation> relations = configService.getAllTableRelations(dsId);
            List<TableRelationDTO> dtos = relations.stream().map(TableRelationDTO::fromEntity).collect(Collectors.toList());
            return Result.success(dtos);
        } catch (Exception e) {
            return Result.error("获取表关联关系失败: " + e.getMessage());
        }
    }
    
    /**
     * 创建表关联
     */
    @PostMapping("/relation")
    public Result<Long> createRelation(@RequestBody TableRelationDTO dto) {
        try {
            TableRelation entity = dto.toEntity();
            Long id = configService.createRelation(entity);
            return Result.success(id);
        } catch (Exception e) {
            return Result.error("创建表关联失败: " + e.getMessage());
        }
    }
    
    /**
     * 更新表关联
     */
    @PutMapping("/relation/{id}")
    public Result updateRelation(@PathVariable Long id, @RequestBody TableRelationDTO dto) {
        try {
            TableRelation entity = dto.toEntity();
            configService.updateRelation(id, entity);
            return Result.success(true);
        } catch (Exception e) {
            return Result.error("更新表关联失败: " + e.getMessage());
        }
    }
    
    /**
     * 删除表关联
     */
    @DeleteMapping("/relation/{id}")
    public Result deleteRelation(@PathVariable Long id) {
        try {
            configService.deleteRelation(id);
            return Result.success(true);
        } catch (Exception e) {
            return Result.error("删除表关联失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取数据源下的表列表（包含关联信息）
     */
    @GetMapping("/tables/{dsId}/withRelations")
    public Result<Map<String, Object>> getTablesWithRelations(@PathVariable Long dsId) {
        try {
            List<TableDTO> tables = dataSourceService.getTables(dsId);
            List<TableRelation> relations = configService.getAllTableRelations(dsId);
            
            Map<String, Object> result = new HashMap<>();
            result.put("tables", tables);
            result.put("relations", relations.stream().map(TableRelationDTO::fromEntity).collect(Collectors.toList()));
            return Result.success(result);
        } catch (Exception e) {
            return Result.error("获取表列表失败: " + e.getMessage());
        }
    }
    
    // ==================== 辅助方法 ====================
    
    private DataSourceDTO toDataSourceDTO(DataSourceConfig config) {
        DataSourceDTO dto = new DataSourceDTO();
        dto.setId(config.getId());
        dto.setDsKey(config.getDsKey());
        dto.setDsName(config.getDsName());
        dto.setDsType(config.getDsType());
        dto.setHost(config.getHost());
        dto.setPort(config.getPort());
        dto.setDatabaseName(config.getDatabaseName());
        dto.setUsername(config.getUsername());
        // 不返回密码
        dto.setConnectionInfo(config.getConnectionInfo());
        return dto;
    }
    
    /**
     * 将 DTO 转换为实体 (用于动态表关联查询)
     */
    private TableRelation toRelationEntity(TableRelationDTO dto) {
        return dto.toEntity();
    }
}
