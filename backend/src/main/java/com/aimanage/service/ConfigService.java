package com.aimanage.service;

import com.aimanage.dto.PageConfigDTO;
import com.aimanage.dto.PageConfigHistoryDTO;
import com.aimanage.dto.PageConfigExportDTO;
import com.aimanage.dto.ConfigExportDTO;
import com.aimanage.dto.TableRelationDTO;
import com.aimanage.entity.PageConfig;
import com.aimanage.entity.DataSourceConfig;
import com.aimanage.entity.TableRelation;
import com.aimanage.entity.PageConfigVersion;
import com.aimanage.repository.PageConfigVersionRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ConfigService {
    
    @PersistenceContext
    private EntityManager entityManager;
    
    private final PageConfigVersionRepository versionRepository;
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    public ConfigService(PageConfigVersionRepository versionRepository) {
        this.versionRepository = versionRepository;
    }
    
    // ==================== 数据源操作 ====================
    
    /**
     * 获取所有数据源配置
     */
    @SuppressWarnings("unchecked")
    public List<DataSourceConfig> getDataSources() {
        return entityManager.createQuery("SELECT d FROM DataSourceConfig d ORDER BY d.id").getResultList();
    }
    
    /**
     * 根据ID获取数据源配置
     */
    public Optional<DataSourceConfig> getDataSourceById(Long id) {
        DataSourceConfig config = entityManager.find(DataSourceConfig.class, id);
        return Optional.ofNullable(config);
    }
    
    /**
     * 根据dsKey获取数据源配置
     */
    @SuppressWarnings("unchecked")
    public Optional<DataSourceConfig> getDataSourceByKey(String dsKey) {
        List<DataSourceConfig> results = entityManager
            .createQuery("SELECT d FROM DataSourceConfig d WHERE d.dsKey = :dsKey")
            .setParameter("dsKey", dsKey)
            .getResultList();
        return results.isEmpty() ? Optional.empty() : Optional.of(results.get(0));
    }
    
    /**
     * 创建数据源配置
     */
    @Transactional
    public DataSourceConfig createDataSource(DataSourceConfig config) {
        entityManager.persist(config);
        return config;
    }
    
    /**
     * 更新数据源配置
     */
    @Transactional
    public DataSourceConfig updateDataSource(Long id, DataSourceConfig newConfig) {
        DataSourceConfig existing = entityManager.find(DataSourceConfig.class, id);
        if (existing == null) {
            throw new RuntimeException("数据源不存在: " + id);
        }
        
        if (newConfig.getDsName() != null) existing.setDsName(newConfig.getDsName());
        if (newConfig.getDsType() != null) existing.setDsType(newConfig.getDsType());
        if (newConfig.getHost() != null) existing.setHost(newConfig.getHost());
        if (newConfig.getPort() != null) existing.setPort(newConfig.getPort());
        if (newConfig.getDatabaseName() != null) existing.setDatabaseName(newConfig.getDatabaseName());
        if (newConfig.getUsername() != null) existing.setUsername(newConfig.getUsername());
        if (newConfig.getPassword() != null) existing.setPassword(newConfig.getPassword());
        if (newConfig.getConnectionInfo() != null) existing.setConnectionInfo(newConfig.getConnectionInfo());
        
        entityManager.merge(existing);
        return existing;
    }
    
    /**
     * 删除数据源配置
     */
    @Transactional
    public void deleteDataSource(Long id) {
        DataSourceConfig config = entityManager.find(DataSourceConfig.class, id);
        if (config != null) {
            entityManager.remove(config);
        }
    }
    
    // ==================== 页面配置操作 ====================
    
    /**
     * 获取所有页面配置
     */
    @SuppressWarnings("unchecked")
    public List<PageConfig> getPages() {
        return entityManager.createQuery("SELECT p FROM PageConfig p ORDER BY p.id").getResultList();
    }
    
    /**
     * 根据pageKey获取页面配置
     */
    @SuppressWarnings("unchecked")
    public Optional<PageConfigDTO> getPageByKey(String pageKey) {
        List<PageConfig> results = entityManager
            .createQuery("SELECT p FROM PageConfig p WHERE p.pageKey = :pageKey")
            .setParameter("pageKey", pageKey)
            .getResultList();
        
        if (results.isEmpty()) {
            return Optional.empty();
        }
        
        PageConfigDTO dto = new PageConfigDTO();
        BeanUtils.copyProperties(results.get(0), dto);
        return Optional.of(dto);
    }
    
    /**
     * 创建页面配置
     */
    @Transactional
    public PageConfig createPage(PageConfigDTO dto) {
        PageConfig config = new PageConfig();
        BeanUtils.copyProperties(dto, config);
        config.setVersion(1);
        entityManager.persist(config);
        
        // 创建版本快照
        createVersionSnapshot(config.getPageKey(), 1, config.getConfig(), "create", null);
        
        return config;
    }
    
    /**
     * 更新页面配置
     */
    @Transactional
    public PageConfig updatePage(String pageKey, PageConfigDTO dto) {
        @SuppressWarnings("unchecked")
        List<PageConfig> results = entityManager
            .createQuery("SELECT p FROM PageConfig p WHERE p.pageKey = :pageKey")
            .setParameter("pageKey", pageKey)
            .getResultList();
        
        if (results.isEmpty()) {
            throw new RuntimeException("页面配置不存在: " + pageKey);
        }
        
        PageConfig existing = results.get(0);
        
        if (dto.getPageName() != null) existing.setPageName(dto.getPageName());
        if (dto.getDatasourceId() != null) existing.setDatasourceId(dto.getDatasourceId());
        if (dto.getConfig() != null) existing.setConfig(dto.getConfig());
        
        // 版本号递增
        Integer newVersion = existing.getVersion() == null ? 1 : existing.getVersion() + 1;
        existing.setVersion(newVersion);
        
        // 创建版本快照
        createVersionSnapshot(existing.getPageKey(), newVersion, existing.getConfig(), "update", null);
        
        entityManager.merge(existing);
        return existing;
    }
    
    /**
     * 删除页面配置
     */
    @Transactional
    public void deletePage(String pageKey) {
        @SuppressWarnings("unchecked")
        List<PageConfig> results = entityManager
            .createQuery("SELECT p FROM PageConfig p WHERE p.pageKey = :pageKey")
            .setParameter("pageKey", pageKey)
            .getResultList();
        
        if (!results.isEmpty()) {
            entityManager.remove(results.get(0));
        }
    }
    
    // ==================== 表关联操作 ====================
    
    /**
     * 获取指定表的关联关系
     */
    @SuppressWarnings("unchecked")
    public List<TableRelation> getTableRelations(Long datasourceId, String tableName) {
        return entityManager
            .createQuery("SELECT t FROM TableRelation t WHERE t.datasourceId = :datasourceId AND t.tableName = :tableName")
            .setParameter("datasourceId", datasourceId)
            .setParameter("tableName", tableName)
            .getResultList();
    }
    
    /**
     * 获取数据源下所有表的关联关系
     */
    @SuppressWarnings("unchecked")
    public List<TableRelation> getAllTableRelations(Long datasourceId) {
        return entityManager
            .createQuery("SELECT t FROM TableRelation t WHERE t.datasourceId = :datasourceId")
            .setParameter("datasourceId", datasourceId)
            .getResultList();
    }
    
    /**
     * 创建表关联
     */
    @Transactional
    public Long createRelation(TableRelation relation) {
        entityManager.persist(relation);
        return relation.getId();
    }
    
    /**
     * 更新表关联
     */
    @Transactional
    public void updateRelation(Long id, TableRelation newRelation) {
        TableRelation existing = entityManager.find(TableRelation.class, id);
        if (existing == null) {
            throw new RuntimeException("表关联不存在: " + id);
        }
        
        if (newRelation.getTableName() != null) existing.setTableName(newRelation.getTableName());
        if (newRelation.getRelationType() != null) existing.setRelationType(newRelation.getRelationType());
        if (newRelation.getForeignTable() != null) existing.setForeignTable(newRelation.getForeignTable());
        if (newRelation.getForeignKey() != null) existing.setForeignKey(newRelation.getForeignKey());
        if (newRelation.getPrimaryKey() != null) existing.setPrimaryKey(newRelation.getPrimaryKey());
        if (newRelation.getRelationName() != null) existing.setRelationName(newRelation.getRelationName());
        
        entityManager.merge(existing);
    }
    
    /**
     * 删除表关联
     */
    @Transactional
    public void deleteRelation(Long id) {
        TableRelation relation = entityManager.find(TableRelation.class, id);
        if (relation != null) {
            entityManager.remove(relation);
        }
    }
    
    // ==================== 配置版本历史 + 导入导出 ====================
    
    /**
     * 获取配置版本历史
     */
    @SuppressWarnings("unchecked")
    public List<PageConfigHistoryDTO> getPageHistory(String pageKey) {
        List<PageConfig> results = entityManager
            .createQuery("SELECT p FROM PageConfig p WHERE p.pageKey = :pageKey")
            .setParameter("pageKey", pageKey)
            .getResultList();
        
        if (results.isEmpty()) {
            throw new RuntimeException("配置不存在: " + pageKey);
        }
        
        PageConfig config = results.get(0);
        List<PageConfigHistoryDTO> history = new ArrayList<>();
        
        // 当前版本
        PageConfigHistoryDTO current = new PageConfigHistoryDTO();
        current.setVersion(config.getConfigVersion());
        current.setConfig(config.getConfig());
        current.setUpdateTime(config.getUpdateTime() != null ? config.getUpdateTime().toString() : null);
        history.add(current);
        
        // 从快照中恢复历史版本
        String snapshot = config.getConfigSnapshot();
        if (snapshot != null && !snapshot.isEmpty()) {
            try {
                JsonNode snapshots = objectMapper.readTree(snapshot);
                for (int i = snapshots.size() - 1; i >= 0; i--) {
                    JsonNode snap = snapshots.get(i);
                    PageConfigHistoryDTO item = new PageConfigHistoryDTO();
                    item.setVersion(snap.get("version").asInt());
                    item.setConfig(snap.get("config").asText());
                    item.setUpdateTime(snap.get("updateTime").asText());
                    if (snap.has("updateBy")) {
                        item.setUpdateBy(snap.get("updateBy").asText());
                    }
                    history.add(item);
                }
            } catch (Exception e) {
                // 快照解析失败，忽略
            }
        }
        
        return history;
    }
    
    /**
     * 回滚到指定版本
     */
    @SuppressWarnings("unchecked")
    @Transactional
    public void rollbackPage(String pageKey, Integer version) {
        List<PageConfig> results = entityManager
            .createQuery("SELECT p FROM PageConfig p WHERE p.pageKey = :pageKey")
            .setParameter("pageKey", pageKey)
            .getResultList();
        
        if (results.isEmpty()) {
            throw new RuntimeException("配置不存在: " + pageKey);
        }
        
        PageConfig config = results.get(0);
        
        if (version >= config.getConfigVersion()) {
            throw new RuntimeException("不能回滚到当前版本或更高版本");
        }
        
        String targetConfig = null;
        
        // 先从当前配置的历史快照中查找
        String snapshot = config.getConfigSnapshot();
        if (snapshot != null && !snapshot.isEmpty()) {
            try {
                JsonNode snapshots = objectMapper.readTree(snapshot);
                for (int i = 0; i < snapshots.size(); i++) {
                    JsonNode snap = snapshots.get(i);
                    if (snap.get("version").asInt() == version) {
                        targetConfig = snap.get("config").asText();
                        break;
                    }
                }
            } catch (Exception e) {
                throw new RuntimeException("解析历史快照失败");
            }
        }
        
        if (targetConfig == null) {
            throw new RuntimeException("未找到版本 " + version + " 的配置快照");
        }
        
        // 保存当前配置到快照（如果还没有）
        ArrayNode snapshots = objectMapper.createArrayNode();
        if (snapshot != null && !snapshot.isEmpty()) {
            try {
                                JsonNode existingSnapshots = objectMapper.readTree(snapshot);
                if (existingSnapshots.isArray()) {
                    snapshots = (ArrayNode) existingSnapshots;
                }
            } catch (Exception e) {
                snapshots = objectMapper.createArrayNode();
            }
        }
        
        // 添加当前版本到快照
        ObjectNode currentSnap = objectMapper.createObjectNode();
        currentSnap.put("version", config.getConfigVersion());
        currentSnap.put("config", config.getConfig());
        currentSnap.put("updateTime", config.getUpdateTime() != null ? config.getUpdateTime().toString() : LocalDateTime.now().toString());
        currentSnap.put("updateBy", "system");
        snapshots.add(currentSnap);
        
        // 更新配置
        config.setConfig(targetConfig);
        config.setConfigVersion(version + 1);
        config.setConfigSnapshot(snapshots.toString());
        config.setUpdateTime(LocalDateTime.now());
        
        entityManager.merge(config);
    }
    
    /**
     * 导出配置
     */
    @SuppressWarnings("unchecked")
    public PageConfigExportDTO exportPage(String pageKey) {
        List<PageConfig> results = entityManager
            .createQuery("SELECT p FROM PageConfig p WHERE p.pageKey = :pageKey")
            .setParameter("pageKey", pageKey)
            .getResultList();
        
        if (results.isEmpty()) {
            throw new RuntimeException("配置不存在: " + pageKey);
        }
        
        PageConfig config = results.get(0);
        
        // 获取数据源 key
        String datasourceKey = null;
        if (config.getDatasourceId() != null) {
            DataSourceConfig ds = entityManager.find(DataSourceConfig.class, config.getDatasourceId());
            if (ds != null) {
                datasourceKey = ds.getDsKey();
            }
        }
        
        PageConfigExportDTO export = new PageConfigExportDTO();
        export.setPageKey(config.getPageKey());
        export.setPageName(config.getPageName());
        export.setDatasourceKey(datasourceKey);
        try {
            export.setConfig(objectMapper.readTree(config.getConfig()));
        } catch (Exception e) {
            export.setConfig(config.getConfig());
        }
        export.setExportTime(LocalDateTime.now().toString());
        
        return export;
    }
    
    /**
     * 导入配置
     */
    @Transactional
    public Long importPage(PageConfigExportDTO importData) {
        // 生成新的 pageKey（避免冲突）
        String newPageKey = importData.getPageKey() + "_" + System.currentTimeMillis();
        
        // 查找数据源 ID
        Long datasourceId = null;
        if (importData.getDatasourceKey() != null) {
            List<DataSourceConfig> dsList = entityManager
                .createQuery("SELECT d FROM DataSourceConfig d WHERE d.dsKey = :dsKey")
                .setParameter("dsKey", importData.getDatasourceKey())
                .getResultList();
            if (!dsList.isEmpty()) {
                datasourceId = dsList.get(0).getId();
            }
        }
        
        PageConfig config = new PageConfig();
        config.setPageKey(newPageKey);
        config.setPageName(importData.getPageName());
        config.setDatasourceId(datasourceId);
        try {
            config.setConfig(objectMapper.writeValueAsString(importData.getConfig()));
        } catch (Exception e) {
            config.setConfig(importData.getConfig() != null ? importData.getConfig().toString() : "{}");
        }
        config.setConfigVersion(1);
        config.setVersion(1);
        config.setConfigSnapshot(null);
        
        entityManager.persist(config);
        
        // 创建版本快照
        createVersionSnapshot(newPageKey, 1, config.getConfig(), "import", null);
        
        return config.getId();
    }
    
    // ==================== 版本历史表操作（page_config_version）====================
    
    /**
     * 创建版本快照
     */
    @Transactional
    public void createVersionSnapshot(String pageKey, Integer version, String configSnapshot, String changeType, String createdBy) {
        PageConfigVersion pv = new PageConfigVersion();
        pv.setPageKey(pageKey);
        pv.setVersion(version);
        pv.setConfigSnapshot(configSnapshot);
        pv.setChangeType(changeType);
        pv.setCreatedBy(createdBy);
        pv.setCreatedAt(LocalDateTime.now());
        versionRepository.save(pv);
    }
    
    /**
     * 获取版本历史列表（基于 page_config_version 表）
     */
    public List<PageConfigVersion> getVersionHistory(String pageKey) {
        return versionRepository.findByPageKeyOrderByVersionDesc(pageKey);
    }
    
    /**
     * 获取指定版本详情
     */
    public Optional<PageConfigVersion> getVersionDetail(String pageKey, Integer version) {
        return versionRepository.findByPageKeyAndVersion(pageKey, version);
    }
    
    /**
     * 回滚到指定版本（基于 page_config_version 表）
     */
    @Transactional
    public void rollbackToVersion(String pageKey, Integer version, String createdBy) {
        Optional<PageConfigVersion> targetOpt = versionRepository.findByPageKeyAndVersion(pageKey, version);
        if (targetOpt.isEmpty()) {
            throw new RuntimeException("版本 " + version + " 不存在");
        }
        
        PageConfigVersion target = targetOpt.get();
        
        // 更新 page_config 表
        @SuppressWarnings("unchecked")
        List<PageConfig> results = entityManager
            .createQuery("SELECT p FROM PageConfig p WHERE p.pageKey = :pageKey")
            .setParameter("pageKey", pageKey)
            .getResultList();
        
        if (results.isEmpty()) {
            throw new RuntimeException("配置不存在: " + pageKey);
        }
        
        PageConfig config = results.get(0);
        Integer currentVersion = config.getVersion() == null ? 1 : config.getVersion() + 1;
        config.setVersion(currentVersion);
        config.setConfig(target.getConfigSnapshot());
        entityManager.merge(config);
        
        // 创建回滚版本记录
        createVersionSnapshot(pageKey, currentVersion, target.getConfigSnapshot(), "rollback", createdBy);
    }
    
}
