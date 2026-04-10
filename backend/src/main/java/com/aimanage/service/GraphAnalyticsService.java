package com.aimanage.service;

import com.aimanage.entity.KgEntity;
import com.aimanage.entity.KgRelation;
import com.aimanage.repository.KgEntityRepository;
import com.aimanage.repository.KgRelationRepository;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class GraphAnalyticsService {

    private final KgEntityRepository entityRepository;
    private final KgRelationRepository relationRepository;

    public GraphAnalyticsService(KgEntityRepository entityRepository, KgRelationRepository relationRepository) {
        this.entityRepository = entityRepository;
        this.relationRepository = relationRepository;
    }

    public List<Long> dfs(Long graphId, Long startEntityId) {
        Set<Long> visited = new LinkedHashSet<>();
        List<KgRelation> relations = relationRepository.findByGraphId(graphId);
        Map<Long, List<Long>> adj = buildAdjacencyList(relations);
        dfsRecursive(startEntityId, adj, visited);
        return new ArrayList<>(visited);
    }

    private void dfsRecursive(Long node, Map<Long, List<Long>> adj, Set<Long> visited) {
        if (visited.contains(node)) return;
        visited.add(node);
        for (Long neighbor : adj.getOrDefault(node, Collections.emptyList())) {
            dfsRecursive(neighbor, adj, visited);
        }
    }

    public List<Long> bfs(Long graphId, Long startEntityId) {
        List<Long> result = new ArrayList<>();
        Set<Long> visited = new HashSet<>();
        Queue<Long> queue = new LinkedList<>();
        queue.offer(startEntityId);
        visited.add(startEntityId);
        List<KgRelation> relations = relationRepository.findByGraphId(graphId);
        Map<Long, List<Long>> adj = buildAdjacencyList(relations);
        
        while (!queue.isEmpty()) {
            Long current = queue.poll();
            result.add(current);
            for (Long neighbor : adj.getOrDefault(current, Collections.emptyList())) {
                if (!visited.contains(neighbor)) {
                    visited.add(neighbor);
                    queue.offer(neighbor);
                }
            }
        }
        return result;
    }

    public List<Long> shortestPath(Long graphId, Long sourceId, Long targetId) {
        if (sourceId.equals(targetId)) return List.of(sourceId);
        List<KgRelation> relations = relationRepository.findByGraphId(graphId);
        Map<Long, List<Long>> adj = buildAdjacencyList(relations);
        
        Map<Long, Long> parent = new HashMap<>();
        Queue<Long> queue = new LinkedList<>();
        queue.offer(sourceId);
        parent.put(sourceId, null);
        
        while (!queue.isEmpty()) {
            Long current = queue.poll();
            for (Long neighbor : adj.getOrDefault(current, Collections.emptyList())) {
                if (!parent.containsKey(neighbor)) {
                    parent.put(neighbor, current);
                    if (neighbor.equals(targetId)) {
                        return reconstructPath(parent, targetId);
                    }
                    queue.offer(neighbor);
                }
            }
        }
        return Collections.emptyList();
    }

    private List<Long> reconstructPath(Map<Long, Long> parent, Long target) {
        List<Long> path = new ArrayList<>();
        Long current = target;
        while (current != null) {
            path.add(0, current);
            current = parent.get(current);
        }
        return path;
    }

    public Map<Long, Double> pageRank(Long graphId, int iterations) {
        List<KgRelation> relations = relationRepository.findByGraphId(graphId);
        List<KgEntity> entities = entityRepository.findByGraphId(graphId);
        if (entities.isEmpty()) return Collections.emptyMap();
        
        Map<Long, List<Long>> adj = buildAdjacencyList(relations);
        Map<Long, List<Long>> reverseAdj = new HashMap<>();
        for (KgEntity e : entities) {
            reverseAdj.put(e.getId(), new ArrayList<>());
        }
        for (KgRelation r : relations) {
            reverseAdj.computeIfAbsent(r.getTargetEntityId(), k -> new ArrayList<>()).add(r.getSourceEntityId());
        }
        
        int n = entities.size();
        Map<Long, Double> rank = new HashMap<>();
        for (KgEntity e : entities) {
            rank.put(e.getId(), 1.0 / n);
        }
        
        double damping = 0.85;
        for (int i = 0; i < iterations; i++) {
            Map<Long, Double> newRank = new HashMap<>();
            double randomJump = (1 - damping) / n;
            for (KgEntity e : entities) {
                double sum = 0.0;
                for (Long inNode : reverseAdj.getOrDefault(e.getId(), Collections.emptyList())) {
                    List<Long> outLinks = adj.getOrDefault(inNode, Collections.emptyList());
                    if (!outLinks.isEmpty()) {
                        sum += rank.get(inNode) / outLinks.size();
                    }
                }
                newRank.put(e.getId(), randomJump + damping * sum);
            }
            rank = newRank;
        }
        return rank;
    }

    public Map<Long, List<Long>> buildAdjacencyListFromGraph(Long graphId) {
        List<KgRelation> relations = relationRepository.findByGraphId(graphId);
        return buildAdjacencyList(relations);
    }

    private Map<Long, List<Long>> buildAdjacencyList(List<KgRelation> relations) {
        Map<Long, List<Long>> adj = new HashMap<>();
        for (KgRelation r : relations) {
            adj.computeIfAbsent(r.getSourceEntityId(), k -> new ArrayList<>()).add(r.getTargetEntityId());
        }
        return adj;
    }
}
