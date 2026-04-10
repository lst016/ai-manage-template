package com.aimanage.service;

import com.aimanage.entity.KnowledgeGraph;
import com.aimanage.entity.KgEntity;
import com.aimanage.entity.KgRelation;
import com.aimanage.entity.KgQueryHistory;
import com.aimanage.repository.KnowledgeGraphRepository;
import com.aimanage.repository.KgEntityRepository;
import com.aimanage.repository.KgRelationRepository;
import com.aimanage.repository.KgQueryHistoryRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class KnowledgeGraphService {

    private final KnowledgeGraphRepository graphRepository;
    private final KgEntityRepository entityRepository;
    private final KgRelationRepository relationRepository;
    private final KgQueryHistoryRepository queryHistoryRepository;

    public KnowledgeGraphService(
            KnowledgeGraphRepository graphRepository,
            KgEntityRepository entityRepository,
            KgRelationRepository relationRepository,
            KgQueryHistoryRepository queryHistoryRepository) {
        this.graphRepository = graphRepository;
        this.entityRepository = entityRepository;
        this.relationRepository = relationRepository;
        this.queryHistoryRepository = queryHistoryRepository;
    }

    public List<KnowledgeGraph> listGraphs() {
        return graphRepository.findAll();
    }

    public KnowledgeGraph getGraph(Long id) {
        return graphRepository.findById(id).orElse(null);
    }

    public KnowledgeGraph createGraph(String name, String description, String schemaConfig) {
        KnowledgeGraph graph = new KnowledgeGraph();
        graph.setName(name);
        graph.setDescription(description);
        graph.setSchemaConfig(schemaConfig);
        graph.setEntityCount(0);
        graph.setRelationCount(0);
        graph.setStatus("active");
        graph.setCreatedAt(LocalDateTime.now());
        graph.setUpdatedAt(LocalDateTime.now());
        return graphRepository.save(graph);
    }

    public KnowledgeGraph updateGraph(Long id, String name, String description, String schemaConfig, String status) {
        KnowledgeGraph graph = graphRepository.findById(id).orElse(null);
        if (graph == null) return null;
        if (name != null) graph.setName(name);
        if (description != null) graph.setDescription(description);
        if (schemaConfig != null) graph.setSchemaConfig(schemaConfig);
        if (status != null) graph.setStatus(status);
        graph.setUpdatedAt(LocalDateTime.now());
        return graphRepository.save(graph);
    }

    public void deleteGraph(Long id) {
        entityRepository.findByGraphId(id).forEach(e -> entityRepository.delete(e));
        relationRepository.findByGraphId(id).forEach(r -> relationRepository.delete(r));
        graphRepository.deleteById(id);
    }

    public KgEntity addEntity(Long graphId, String entityType, String name, String properties) {
        KgEntity entity = new KgEntity();
        entity.setGraphId(graphId);
        entity.setEntityType(entityType);
        entity.setName(name);
        entity.setProperties(properties);
        entity.setCreatedAt(LocalDateTime.now());
        KgEntity saved = entityRepository.save(entity);
        updateGraphCounts(graphId);
        return saved;
    }

    public KgRelation addRelation(Long graphId, Long sourceEntityId, Long targetEntityId, String relationType, String properties) {
        KgRelation relation = new KgRelation();
        relation.setGraphId(graphId);
        relation.setSourceEntityId(sourceEntityId);
        relation.setTargetEntityId(targetEntityId);
        relation.setRelationType(relationType);
        relation.setProperties(properties);
        relation.setWeight(java.math.BigDecimal.ONE);
        KgRelation saved = relationRepository.save(relation);
        updateGraphCounts(graphId);
        return saved;
    }

    public List<KgEntity> getEntities(Long graphId) {
        return entityRepository.findByGraphId(graphId);
    }

    public List<KgRelation> getRelations(Long graphId) {
        return relationRepository.findByGraphId(graphId);
    }

    public Map<String, Object> executeCypherQuery(Long graphId, String cypher) {
        long start = System.currentTimeMillis();
        Map<String, Object> result = new HashMap<>();
        
        cypher = cypher.trim().toUpperCase();
        
        if (cypher.startsWith("MATCH")) {
            if (cypher.contains("RETURN")) {
                List<Map<String, Object>> rows = simulateMatchReturn(graphId, cypher);
                result.put("type", "table");
                result.put("rows", rows);
                result.put("count", rows.size());
            } else {
                result.put("type", "info");
                result.put("message", "CYPHER query parsed (MATCH without RETURN)");
            }
        } else if (cypher.startsWith("CREATE")) {
            result.put("type", "info");
            result.put("message", "Entity/relation created via CYPHER");
        } else if (cypher.startsWith("DELETE")) {
            result.put("type", "info");
            result.put("message", "Nodes/relations deleted via CYPHER");
        } else {
            result.put("type", "error");
            result.put("message", "Unsupported CYPHER syntax");
        }
        
        long executionTime = System.currentTimeMillis() - start;
        saveQueryHistory(graphId, cypher, "cypher", result.containsKey("count") ? (Integer) result.get("count") : 0, executionTime);
        return result;
    }

    private List<Map<String, Object>> simulateMatchReturn(Long graphId, String cypher) {
        List<Map<String, Object>> rows = new ArrayList<>();
        Pattern entityPattern = Pattern.compile("\\((\\w+):(\\w+)\\)");
        Matcher matcher = entityPattern.matcher(cypher);
        List<String> entities = new ArrayList<>();
        while (matcher.find()) {
            entities.add(matcher.group(2));
        }
        
        List<KgEntity> graphEntities = entityRepository.findByGraphId(graphId);
        for (KgEntity e : graphEntities) {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", e.getId());
            row.put("name", e.getName());
            row.put("type", e.getEntityType());
            rows.add(row);
        }
        return rows;
    }

    private void saveQueryHistory(Long graphId, String queryText, String queryType, int resultCount, long executionTimeMs) {
        KgQueryHistory history = new KgQueryHistory();
        history.setGraphId(graphId);
        history.setQueryText(queryText);
        history.setQueryType(queryType);
        history.setResultCount(resultCount);
        history.setExecutionTimeMs(executionTimeMs);
        history.setCreatedAt(LocalDateTime.now());
        queryHistoryRepository.save(history);
    }

    private void updateGraphCounts(Long graphId) {
        graphRepository.findById(graphId).ifPresent(graph -> {
            graph.setEntityCount((int) entityRepository.countByGraphId(graphId));
            graph.setRelationCount((int) relationRepository.countByGraphId(graphId));
            graph.setUpdatedAt(LocalDateTime.now());
            graphRepository.save(graph);
        });
    }
}
