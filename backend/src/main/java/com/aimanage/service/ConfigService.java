package com.aimanage.service;

import com.aimanage.dto.PageConfigDTO;
import com.aimanage.dto.TableRelationDTO;
import com.aimanage.entity.PageConfig;
import com.aimanage.entity.DataSourceConfig;
import com.aimanage.entity.TableRelation;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ConfigService {
    
    @PersistenceContext
    private EntityManager entityManager;
    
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
        existing.setVersion(existing.getVersion() == null ? 1 : existing.getVersion() + 1);
        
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
    public List<TableRelationDTO> getTableRelations(Long datasourceId, String tableName) {
        List<TableRelation> relations = entityManager
            .createQuery("SELECT t FROM TableRelation t WHERE t.datasourceId = :datasourceId AND t.tableName = :tableName")
            .setParameter("datasourceId", datasourceId)
            .setParameter("tableName", tableName)
            .getResultList();
        return relations.stream().map(TableRelationDTO::fromEntity).collect(Collectors.toList());
    }
    
    /**
     * 获取数据源下所有表的关联关系
     */
    @SuppressWarnings("unchecked")
    public List<TableRelationDTO> getAllTableRelations(Long datasourceId) {
        List<TableRelation> relations = entityManager
            .createQuery("SELECT t FROM TableRelation t WHERE t.datasourceId = :datasourceId")
            .setParameter("datasourceId", datasourceId)
            .getResultList();
        return relations.stream().map(TableRelationDTO::fromEntity).collect(Collectors.toList());
    }
    
    /**
     * 创建表关联
     */
    @Transactional
    public Long createRelation(TableRelationDTO dto) {
        TableRelation entity = dto.toEntity();
        entityManager.persist(entity);
        return entity.getId();
    }
    
    /**
     * 更新表关联
     */
    @Transactional
    public void updateRelation(Long id, TableRelationDTO dto) {
        TableRelation existing = entityManager.find(TableRelation.class, id);
        if (existing == null) {
            throw new RuntimeException("表关联不存在: " + id);
        }
        
        if (dto.getTableName() != null) existing.setTableName(dto.getTableName());
        if (dto.getRelationType() != null) existing.setRelationType(dto.getRelationType());
        if (dto.getForeignTable() != null) existing.setForeignTable(dto.getForeignTable());
        if (dto.getForeignKey() != null) existing.setForeignKey(dto.getForeignKey());
        if (dto.getPrimaryKey() != null) existing.setPrimaryKey(dto.getPrimaryKey());
        if (dto.getRelationName() != null) existing.setRelationName(dto.getRelationName());
        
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
}
