package com.aimanage.controller;

import com.aimanage.entity.*;
import com.aimanage.service.DataCatalogService;
import com.aimanage.service.DataQualityService;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/data-catalog")
public class DataCatalogController {
    
    private final DataCatalogService catalogService;
    private final DataQualityService qualityService;
    
    public DataCatalogController(DataCatalogService catalogService, DataQualityService qualityService) {
        this.catalogService = catalogService;
        this.qualityService = qualityService;
    }
    
    // ==================== Table Management ====================
    @PostMapping("/tables")
    public Map<String, Object> createTable(@RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            String catalogKey = (String) body.get("catalogKey");
            String databaseName = (String) body.get("databaseName");
            String schemaName = (String) body.get("schemaName");
            String tableName = (String) body.get("tableName");
            String tableAlias = (String) body.get("tableAlias");
            String description = (String) body.get("description");
            Long userId = toLong(body.get("userId"));
            
            DataCatalogTable table = catalogService.createTable(catalogKey, databaseName, schemaName,
                tableName, tableAlias, description, userId);
            result.put("success", true);
            result.put("data", table);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @GetMapping("/tables")
    public Map<String, Object> getAllTables() {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", catalogService.getAllTables());
        return result;
    }
    
    @GetMapping("/tables/{id}")
    public Map<String, Object> getTableById(@PathVariable Long id) {
        Map<String, Object> result = new HashMap<>();
        Optional<DataCatalogTable> table = catalogService.getTableById(id);
        result.put("success", table.isPresent());
        table.ifPresent(t -> result.put("data", t));
        return result;
    }
    
    @GetMapping("/tables/key/{catalogKey}")
    public Map<String, Object> getTableByKey(@PathVariable String catalogKey) {
        Map<String, Object> result = new HashMap<>();
        Optional<DataCatalogTable> table = catalogService.getTableByKey(catalogKey);
        result.put("success", table.isPresent());
        table.ifPresent(t -> result.put("data", t));
        return result;
    }
    
    @PutMapping("/tables/{id}")
    public Map<String, Object> updateTable(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            DataCatalogTable table = catalogService.updateTable(id,
                (String) body.get("tableAlias"),
                (String) body.get("description"),
                (String) body.get("ownerName"),
                (String) body.get("department"),
                (String) body.get("classification"),
                (String) body.get("tags"));
            result.put("success", table != null);
            if (table != null) result.put("data", table);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @DeleteMapping("/tables/{id}")
    public Map<String, Object> deleteTable(@PathVariable Long id) {
        Map<String, Object> result = new HashMap<>();
        try {
            catalogService.deleteTable(id);
            result.put("success", true);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @GetMapping("/tables/{id}/stats")
    public Map<String, Object> getTableStats(@PathVariable Long id) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", catalogService.getTableStats(id));
        return result;
    }
    
    // ==================== Field Management ====================
    @PostMapping("/tables/{tableId}/fields")
    public Map<String, Object> addField(@PathVariable Long tableId, @RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            String fieldName = (String) body.get("fieldName");
            String dataType = (String) body.get("dataType");
            String fieldAlias = (String) body.get("fieldAlias");
            String description = (String) body.get("description");
            Long userId = toLong(body.get("userId"));
            
            DataCatalogField field = catalogService.addField(tableId, fieldName, dataType, fieldAlias, description, userId);
            result.put("success", true);
            result.put("data", field);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @GetMapping("/tables/{tableId}/fields")
    public Map<String, Object> getFields(@PathVariable Long tableId) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", catalogService.getFieldsByTableId(tableId));
        return result;
    }
    
    @PutMapping("/fields/{fieldId}")
    public Map<String, Object> updateField(@PathVariable Long fieldId, @RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            DataCatalogField field = catalogService.updateField(fieldId,
                (String) body.get("fieldAlias"),
                (String) body.get("description"),
                (String) body.get("dataType"),
                (Boolean) body.get("isSensitive"),
                (String) body.get("sensitivityLevel"),
                (String) body.get("businessTerms"));
            result.put("success", field != null);
            if (field != null) result.put("data", field);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @DeleteMapping("/fields/{fieldId}")
    public Map<String, Object> deleteField(@PathVariable Long fieldId) {
        Map<String, Object> result = new HashMap<>();
        try {
            catalogService.deleteField(fieldId);
            result.put("success", true);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    // ==================== Business Term Management ====================
    @PostMapping("/terms")
    public Map<String, Object> createTerm(@RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            String termKey = (String) body.get("termKey");
            String termName = (String) body.get("termName");
            String definition = (String) body.get("definition");
            String businessDefinition = (String) body.get("businessDefinition");
            String category = (String) body.get("category");
            Long userId = toLong(body.get("userId"));
            
            BusinessTerm term = catalogService.createTerm(termKey, termName, definition,
                businessDefinition, category, userId);
            result.put("success", true);
            result.put("data", term);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @GetMapping("/terms")
    public Map<String, Object> getAllTerms() {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", catalogService.getAllTerms());
        return result;
    }
    
    @GetMapping("/terms/key/{termKey}")
    public Map<String, Object> getTermByKey(@PathVariable String termKey) {
        Map<String, Object> result = new HashMap<>();
        Optional<BusinessTerm> term = catalogService.getTermByKey(termKey);
        result.put("success", term.isPresent());
        term.ifPresent(t -> result.put("data", t));
        return result;
    }
    
    @GetMapping("/terms/search")
    public Map<String, Object> searchTerms(@RequestParam String keyword) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", catalogService.searchTerms(keyword));
        return result;
    }
    
    @DeleteMapping("/terms/{id}")
    public Map<String, Object> deleteTerm(@PathVariable Long id) {
        Map<String, Object> result = new HashMap<>();
        try {
            catalogService.deleteTerm(id);
            result.put("success", true);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    // ==================== Lineage Management ====================
    @PostMapping("/lineage")
    public Map<String, Object> createLineage(@RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            String lineageKey = (String) body.get("lineageKey");
            Long sourceTableId = toLong(body.get("sourceTableId"));
            Long targetTableId = toLong(body.get("targetTableId"));
            String transformType = (String) body.get("transformType");
            String transformLogic = (String) body.get("transformLogic");
            String sqlExpression = (String) body.get("sqlExpression");
            Long userId = toLong(body.get("userId"));
            
            DataLineageV2 lineage = catalogService.createLineage(lineageKey, sourceTableId, targetTableId,
                transformType, transformLogic, sqlExpression, userId);
            result.put("success", true);
            result.put("data", lineage);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @GetMapping("/tables/{tableId}/lineage")
    public Map<String, Object> getLineage(@PathVariable Long tableId) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", catalogService.getLineageGraph(tableId));
        return result;
    }
    
    @DeleteMapping("/lineage/{id}")
    public Map<String, Object> deleteLineage(@PathVariable Long id) {
        Map<String, Object> result = new HashMap<>();
        try {
            catalogService.deleteLineage(id);
            result.put("success", true);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    // ==================== Data Quality ====================
    @PostMapping("/quality/rules")
    public Map<String, Object> createRule(@RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            String ruleKey = (String) body.get("ruleKey");
            Long tableId = toLong(body.get("tableId"));
            Long fieldId = toLong(body.get("fieldId"));
            String ruleType = (String) body.get("ruleType");
            String ruleName = (String) body.get("ruleName");
            String checkQuery = (String) body.get("checkQuery");
            String dimension = (String) body.get("dimension");
            BigDecimal thresholdMin = toDecimal(body.get("thresholdMin"));
            BigDecimal thresholdMax = toDecimal(body.get("thresholdMax"));
            Long userId = toLong(body.get("userId"));
            
            DataQualityRule rule = qualityService.createRule(ruleKey, tableId, fieldId,
                ruleType, ruleName, checkQuery, dimension, thresholdMin, thresholdMax, userId);
            result.put("success", true);
            result.put("data", rule);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @GetMapping("/quality/rules")
    public Map<String, Object> getAllRules() {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", qualityService.getAllRules());
        return result;
    }
    
    @GetMapping("/quality/rules/{id}")
    public Map<String, Object> getRuleById(@PathVariable Long id) {
        Map<String, Object> result = new HashMap<>();
        Optional<DataQualityRule> rule = qualityService.getRuleById(id);
        result.put("success", rule.isPresent());
        rule.ifPresent(r -> result.put("data", r));
        return result;
    }
    
    @PostMapping("/quality/rules/{ruleId}/execute")
    public Map<String, Object> executeCheck(@PathVariable Long ruleId, @RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            Long userId = toLong(body.get("userId"));
            DataQualityResult qr = qualityService.executeCheck(ruleId, userId);
            result.put("success", true);
            result.put("data", qr);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @PostMapping("/quality/rules/execute-batch")
    public Map<String, Object> executeBatchChecks(@RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            List<?> ruleIdList = (List<?>) body.get("ruleIds");
            Long userId = toLong(body.get("userId"));
            List<Long> ruleIds = ruleIdList.stream().map(r -> ((Number) r).longValue()).toList();
            List<DataQualityResult> results = qualityService.executeBatchChecks(ruleIds, userId);
            result.put("success", true);
            result.put("data", results);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @GetMapping("/quality/dashboard")
    public Map<String, Object> getQualityDashboard() {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", qualityService.getQualityDashboard());
        return result;
    }
    
    @GetMapping("/quality/results")
    public Map<String, Object> getRecentResults(@RequestParam(defaultValue = "20") int limit) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", qualityService.getRecentResults(limit));
        return result;
    }
    
    private Long toLong(Object val) {
        if (val == null) return 0L;
        if (val instanceof Long) return (Long) val;
        if (val instanceof Number) return ((Number) val).longValue();
        return 0L;
    }
    
    private BigDecimal toDecimal(Object val) {
        if (val == null) return null;
        if (val instanceof BigDecimal) return (BigDecimal) val;
        if (val instanceof Number) return BigDecimal.valueOf(((Number) val).doubleValue());
        return null;
    }
}
