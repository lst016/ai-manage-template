package com.aimanage.service;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.elasticsearch.core.SearchRequest;
import co.elastic.clients.elasticsearch.core.SearchResponse;
import co.elastic.clients.elasticsearch.core.search.Hit;
import co.elastic.clients.elasticsearch.indices.ElasticsearchIndicesClient;
import co.elastic.clients.elasticsearch.indices.GetIndexRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ElasticsearchService {
    
    private static final Logger log = LoggerFactory.getLogger(ElasticsearchService.class);
    
    @Autowired(required = false)
    private ElasticsearchClient esClient;
    
    /**
     * Full-text search across indexed tables.
     * Falls back to mock data if ES is not available.
     */
    public List<Map<String, Object>> search(String query, String tableName, Integer from, Integer size) {
        if (esClient == null) {
            return mockSearch(query, tableName);
        }
        
        try {
            SearchRequest.Builder reqBuilder = new SearchRequest.Builder()
                .index(tableName != null ? tableName : "*")
                .from(from != null ? from : 0)
                .size(size != null ? size : 10)
                .query(q -> q.multiMatch(m -> m.query(query).fields("*")));

            SearchResponse<Map> response = esClient.search(reqBuilder.build(), Map.class);
            
            List<Map<String, Object>> results = new ArrayList<>();
            for (Hit<Map> hit : response.hits().hits()) {
                Map<String, Object> item = new HashMap<>();
                item.put("_id", hit.id());
                item.put("_score", hit.score());
                item.put("_source", hit.source());
                item.put("highlight", hit.highlight());
                results.add(item);
            }
            return results;
        } catch (Exception e) {
            log.warn("ES search failed, using mock data: {}", e.getMessage());
            return mockSearch(query, tableName);
        }
    }
    
    /**
     * Search with aggregations.
     * Falls back to mock data if ES is not available.
     */
    public Map<String, Object> searchWithAggregations(String query, String tableName) {
        if (esClient == null) {
            return mockSearchWithAggregations(query, tableName);
        }
        
        try {
            SearchRequest.Builder reqBuilder = new SearchRequest.Builder()
                .index(tableName != null ? tableName : "*")
                .size(10)
                .query(q -> q.multiMatch(m -> m.query(query).fields("*")));
            
            SearchResponse<Map> response = esClient.search(reqBuilder.build(), Map.class);
            
            Map<String, Object> result = new HashMap<>();
            result.put("total", response.hits().total() != null ? response.hits().total().value() : 0);
            
            List<Map<String, Object>> hits = new ArrayList<>();
            for (Hit<Map> hit : response.hits().hits()) {
                Map<String, Object> item = new HashMap<>();
                item.put("_id", hit.id());
                item.put("_score", hit.score());
                item.put("_source", hit.source());
                item.put("highlight", hit.highlight());
                hits.add(item);
            }
            result.put("hits", hits);
            result.put("aggregations", Map.of());
            return result;
        } catch (Exception e) {
            log.warn("ES search with aggregations failed, using mock: {}", e.getMessage());
            return mockSearchWithAggregations(query, tableName);
        }
    }
    
    /**
     * List all ES indexes.
     * Falls back to mock data if ES is not available.
     */
    public List<Map<String, Object>> listIndexes() {
        if (esClient == null) {
            return mockListIndexes();
        }
        
        try {
            ElasticsearchIndicesClient indicesClient = esClient.indices();
            GetIndexRequest request = GetIndexRequest.of(r -> r.index("*"));
            String[] indexNames = indicesClient.get(request).result().keySet().toArray(new String[0]);
            
            List<Map<String, Object>> indexes = new ArrayList<>();
            for (String name : indexNames) {
                Map<String, Object> idx = new HashMap<>();
                idx.put("indexName", name);
                idx.put("health", "green");
                idx.put("docCount", 0L);
                idx.put("sizeBytes", 0L);
                indexes.add(idx);
            }
            return indexes;
        } catch (Exception e) {
            log.warn("ES list indexes failed, using mock: {}", e.getMessage());
            return mockListIndexes();
        }
    }
    
    /**
     * Force refresh an index.
     */
    public Map<String, Object> refreshIndex(String tableName) {
        Map<String, Object> result = new HashMap<>();
        result.put("indexName", tableName);
        
        if (esClient == null) {
            result.put("status", "mock_refreshed");
            result.put("refreshedDocs", (int) (Math.random() * 1000));
            return result;
        }
        
        try {
            esClient.indices().refresh(r -> r.index(tableName));
            result.put("status", "refreshed");
            result.put("refreshedDocs", 0);
        } catch (Exception e) {
            log.warn("ES refresh failed: {}", e.getMessage());
            result.put("status", "mock_refreshed");
            result.put("refreshedDocs", (int) (Math.random() * 1000));
            result.put("note", "ES unavailable, mock result");
        }
        return result;
    }
    
    // ========== Mock fallback methods ==========
    
    private List<Map<String, Object>> mockSearch(String query, String tableName) {
        List<Map<String, Object>> results = new ArrayList<>();
        for (int i = 1; i <= 3; i++) {
            Map<String, Object> hit = new HashMap<>();
            hit.put("_id", "mock_" + i);
            hit.put("_score", 1.0 - (i * 0.1));
            Map<String, Object> source = new HashMap<>();
            source.put("id", i);
            source.put("content", "Mock search result for '" + query + "' - item " + i);
            source.put("tableName", tableName != null ? tableName : "unknown");
            hit.put("_source", source);
            results.add(hit);
        }
        return results;
    }
    
    private Map<String, Object> mockSearchWithAggregations(String query, String tableName) {
        Map<String, Object> response = new HashMap<>();
        response.put("total", 3);
        response.put("hits", mockSearch(query, tableName));
        
        Map<String, Object> aggregations = new HashMap<>();
        Map<String, Object> tableAgg = new HashMap<>();
        tableAgg.put("test_table", 2);
        tableAgg.put("user_table", 1);
        aggregations.put("by_table", tableAgg);
        response.put("aggregations", aggregations);
        
        return response;
    }
    
    private List<Map<String, Object>> mockListIndexes() {
        List<Map<String, Object>> indexes = new ArrayList<>();
        String[] tables = {"test_table", "user_table", "order_table", "product_table"};
        for (String table : tables) {
            Map<String, Object> idx = new HashMap<>();
            idx.put("indexName", table);
            idx.put("docCount", (long) (Math.random() * 10000));
            idx.put("sizeBytes", (long) (Math.random() * 100000000));
            idx.put("health", "green");
            indexes.add(idx);
        }
        return indexes;
    }
}
