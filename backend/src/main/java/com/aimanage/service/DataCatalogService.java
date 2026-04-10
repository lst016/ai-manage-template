package com.aimanage.service;

import com.aimanage.entity.*;
import com.aimanage.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class DataCatalogService {
    
    private final DataCatalogTableRepository tableRepository;
    private final DataCatalogFieldRepository fieldRepository;
    private final BusinessTermRepository termRepository;
    private final DataLineageV2Repository lineageRepository;
    
    public DataCatalogService(
            DataCatalogTableRepository tableRepository,
            DataCatalogFieldRepository fieldRepository,
            BusinessTermRepository termRepository,
            DataLineageV2Repository lineageRepository) {
        this.tableRepository = tableRepository;
        this.fieldRepository = fieldRepository;
        this.termRepository = termRepository;
        this.lineageRepository = lineageRepository;
    }
    
    // ==================== Table Management ====================
    @Transactional
    public DataCatalogTable createTable(String catalogKey, String databaseName, String schemaName,
            String tableName, String tableAlias, String description, Long userId) {
        DataCatalogTable table = new DataCatalogTable();
        table.setCatalogKey(catalogKey);
        table.setDatabaseName(databaseName);
        table.setSchemaName(schemaName);
        table.setTableName(tableName);
        table.setTableAlias(tableAlias);
        table.setDescription(description);
        table.setTableType("TABLE");
        table.setClassification("INTERNAL");
        table.setIsActive(true);
        table.setUserId(userId);
        table.setCreatedAt(LocalDateTime.now());
        table.setUpdatedAt(LocalDateTime.now());
        return tableRepository.save(table);
    }
    
    public List<DataCatalogTable> getAllTables() {
        return tableRepository.findByIsActive(true);
    }
    
    public Optional<DataCatalogTable> getTableById(Long id) {
        return tableRepository.findById(id);
    }
    
    public Optional<DataCatalogTable> getTableByKey(String catalogKey) {
        return tableRepository.findByCatalogKey(catalogKey);
    }
    
    public List<DataCatalogTable> getTablesByDatabase(String databaseName) {
        return tableRepository.findByDatabaseName(databaseName);
    }
    
    @Transactional
    public DataCatalogTable updateTable(Long id, String tableAlias, String description,
            String ownerName, String department, String classification, String tags) {
        return tableRepository.findById(id).map(table -> {
            if (tableAlias != null) table.setTableAlias(tableAlias);
            if (description != null) table.setDescription(description);
            if (ownerName != null) table.setOwnerName(ownerName);
            if (department != null) table.setDepartment(department);
            if (classification != null) table.setClassification(classification);
            if (tags != null) table.setTags(tags);
            table.setUpdatedAt(LocalDateTime.now());
            return tableRepository.save(table);
        }).orElse(null);
    }
    
    @Transactional
    public void deleteTable(Long id) {
        fieldRepository.findByTableId(id).forEach(fieldRepository::delete);
        tableRepository.deleteById(id);
    }
    
    // ==================== Field Management ====================
    @Transactional
    public DataCatalogField addField(Long tableId, String fieldName, String dataType,
            String fieldAlias, String description, Long userId) {
        if (fieldRepository.findByTableIdAndFieldName(tableId, fieldName).isPresent()) {
            throw new RuntimeException("Field already exists: " + fieldName);
        }
        DataCatalogField field = new DataCatalogField();
        field.setTableId(tableId);
        field.setFieldName(fieldName);
        field.setFieldAlias(fieldAlias);
        field.setDescription(description);
        field.setDataType(dataType);
        field.setIsNullable(true);
        field.setIsPrimaryKey(false);
        field.setIsForeignKey(false);
        field.setIsPartitionKey(false);
        field.setIsIndexed(false);
        field.setIsSensitive(false);
        field.setSensitivityLevel("NORMAL");
        field.setUserId(userId);
        field.setCreatedAt(LocalDateTime.now());
        field.setUpdatedAt(LocalDateTime.now());
        return fieldRepository.save(field);
    }
    
    public List<DataCatalogField> getFieldsByTableId(Long tableId) {
        return fieldRepository.findByTableId(tableId);
    }
    
    @Transactional
    public DataCatalogField updateField(Long fieldId, String fieldAlias, String description,
            String dataType, Boolean isSensitive, String sensitivityLevel, String businessTerms) {
        return fieldRepository.findById(fieldId).map(field -> {
            if (fieldAlias != null) field.setFieldAlias(fieldAlias);
            if (description != null) field.setDescription(description);
            if (dataType != null) field.setDataType(dataType);
            if (isSensitive != null) field.setIsSensitive(isSensitive);
            if (sensitivityLevel != null) field.setSensitivityLevel(sensitivityLevel);
            if (businessTerms != null) field.setBusinessTerms(businessTerms);
            field.setUpdatedAt(LocalDateTime.now());
            return fieldRepository.save(field);
        }).orElse(null);
    }
    
    @Transactional
    public void deleteField(Long fieldId) {
        fieldRepository.deleteById(fieldId);
    }
    
    // ==================== Business Term Management ====================
    @Transactional
    public BusinessTerm createTerm(String termKey, String termName, String definition,
            String businessDefinition, String category, Long userId) {
        BusinessTerm term = new BusinessTerm();
        term.setTermKey(termKey);
        term.setTermName(termName);
        term.setDefinition(definition);
        term.setBusinessDefinition(businessDefinition);
        term.setCategory(category);
        term.setStatus("APPROVED");
        term.setUsageCount(0);
        term.setUserId(userId);
        term.setCreatedAt(LocalDateTime.now());
        term.setUpdatedAt(LocalDateTime.now());
        return termRepository.save(term);
    }
    
    public List<BusinessTerm> getAllTerms() {
        return termRepository.findAll();
    }
    
    public Optional<BusinessTerm> getTermByKey(String termKey) {
        return termRepository.findByTermKey(termKey);
    }
    
    public List<BusinessTerm> searchTerms(String keyword) {
        return termRepository.findByTermNameContaining(keyword);
    }
    
    @Transactional
    public void deleteTerm(Long id) {
        termRepository.deleteById(id);
    }
    
    // ==================== Lineage Management ====================
    @Transactional
    public DataLineageV2 createLineage(String lineageKey, Long sourceTableId, Long targetTableId,
            String transformType, String transformLogic, String sqlExpression, Long userId) {
        DataLineageV2 lineage = new DataLineageV2();
        lineage.setLineageKey(lineageKey);
        lineage.setSourceTableId(sourceTableId);
        lineage.setTargetTableId(targetTableId);
        lineage.setTransformType(transformType != null ? transformType : "DIRECT");
        lineage.setTransformLogic(transformLogic);
        lineage.setSqlExpression(sqlExpression);
        lineage.setIsActive(true);
        lineage.setConfidenceLevel("HIGH");
        lineage.setUserId(userId);
        lineage.setCreatedAt(LocalDateTime.now());
        lineage.setUpdatedAt(LocalDateTime.now());
        return lineageRepository.save(lineage);
    }
    
    public List<DataLineageV2> getUpstreamLineage(Long tableId) {
        return lineageRepository.findByTargetTableId(tableId);
    }
    
    public List<DataLineageV2> getDownstreamLineage(Long tableId) {
        return lineageRepository.findBySourceTableId(tableId);
    }
    
    public Map<String, Object> getLineageGraph(Long tableId) {
        Map<String, Object> graph = new HashMap<>();
        List<DataLineageV2> upstream = getUpstreamLineage(tableId);
        List<DataLineageV2> downstream = getDownstreamLineage(tableId);
        
        graph.put("upstream", upstream);
        graph.put("downstream", downstream);
        graph.put("upstreamCount", upstream.size());
        graph.put("downstreamCount", downstream.size());
        return graph;
    }
    
    @Transactional
    public void deleteLineage(Long id) {
        lineageRepository.deleteById(id);
    }
    
    // ==================== Statistics ====================
    public Map<String, Object> getTableStats(Long tableId) {
        Map<String, Object> stats = new HashMap<>();
        List<DataCatalogField> fields = fieldRepository.findByTableId(tableId);
        
        long totalFields = fields.size();
        long sensitiveFields = fields.stream().filter(f -> Boolean.TRUE.equals(f.getIsSensitive())).count();
        long nullableFields = fields.stream().filter(f -> Boolean.TRUE.equals(f.getIsNullable())).count();
        long pkFields = fields.stream().filter(f -> Boolean.TRUE.equals(f.getIsPrimaryKey())).count();
        
        // Calculate quality score
        BigDecimal avgQuality = fields.stream()
            .filter(f -> f.getQualityScore() != null)
            .map(DataCatalogField::getQualityScore)
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .divide(totalFields > 0 ? BigDecimal.valueOf(totalFields) : BigDecimal.ONE, 2, java.math.RoundingMode.HALF_UP);
        
        stats.put("totalFields", totalFields);
        stats.put("sensitiveFields", sensitiveFields);
        stats.put("nullableFields", nullableFields);
        stats.put("primaryKeyFields", pkFields);
        stats.put("avgQualityScore", avgQuality);
        
        // Lineage stats
        stats.put("upstreamCount", getUpstreamLineage(tableId).size());
        stats.put("downstreamCount", getDownstreamLineage(tableId).size());
        
        return stats;
    }
}
