package com.aimanage.service;

import com.aimanage.entity.*;
import com.aimanage.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ChatbotBuilderService {
    
    private final ChatbotFlowRepository flowRepository;
    private final ChatbotNodeRepository nodeRepository;
    private final ChatbotEdgeRepository edgeRepository;
    private final ChatbotIntentRepository intentRepository;
    private final ChatbotEntityRepository entityRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    public ChatbotBuilderService(
            ChatbotFlowRepository flowRepository,
            ChatbotNodeRepository nodeRepository,
            ChatbotEdgeRepository edgeRepository,
            ChatbotIntentRepository intentRepository,
            ChatbotEntityRepository entityRepository) {
        this.flowRepository = flowRepository;
        this.nodeRepository = nodeRepository;
        this.edgeRepository = edgeRepository;
        this.intentRepository = intentRepository;
        this.entityRepository = entityRepository;
    }
    
    @Transactional
    public ChatbotFlow createFlow(String name, String description, String flowKey, Long userId) {
        ChatbotFlow flow = new ChatbotFlow();
        flow.setName(name);
        flow.setDescription(description);
        flow.setFlowKey(flowKey);
        flow.setStatus("DRAFT");
        flow.setVersion(1);
        flow.setExecutionCount(0);
        flow.setAvgDurationMs(0);
        flow.setIsActive(true);
        flow.setUserId(userId);
        flow.setCreatedAt(LocalDateTime.now());
        flow.setUpdatedAt(LocalDateTime.now());
        return flowRepository.save(flow);
    }
    
    public List<ChatbotFlow> getAllFlows() {
        return flowRepository.findAll();
    }
    
    public Optional<ChatbotFlow> getFlowById(Long id) {
        return flowRepository.findById(id);
    }
    
    public Optional<ChatbotFlow> getFlowByKey(String flowKey) {
        return flowRepository.findByFlowKey(flowKey);
    }
    
    @Transactional
    public ChatbotFlow updateFlow(Long id, String name, String description, String status,
            String variables, String settings) {
        return flowRepository.findById(id).map(flow -> {
            if (name != null) flow.setName(name);
            if (description != null) flow.setDescription(description);
            if (status != null) flow.setStatus(status);
            if (variables != null) flow.setVariables(variables);
            if (settings != null) flow.setSettings(settings);
            flow.setUpdatedAt(LocalDateTime.now());
            return flowRepository.save(flow);
        }).orElse(null);
    }
    
    @Transactional
    public void deleteFlow(Long id) {
        nodeRepository.findByFlowId(id).forEach(node -> {
            edgeRepository.deleteAll(edgeRepository.findByFlowId(id));
            nodeRepository.delete(node);
        });
        intentRepository.findByFlowId(id).forEach(intentRepository::delete);
        entityRepository.findByFlowId(id).forEach(entityRepository::delete);
        flowRepository.deleteById(id);
    }
    
    @Transactional
    public ChatbotNode addNode(Long flowId, String nodeKey, String nodeType,
            Integer positionX, Integer positionY, String config, Long userId) {
        if (nodeRepository.findByFlowIdAndNodeKey(flowId, nodeKey).isPresent()) {
            throw new RuntimeException("Node key already exists: " + nodeKey);
        }
        ChatbotNode node = new ChatbotNode();
        node.setFlowId(flowId);
        node.setNodeKey(nodeKey);
        node.setNodeType(nodeType);
        node.setPositionX(positionX != null ? positionX : 0);
        node.setPositionY(positionY != null ? positionY : 0);
        node.setConfig(config);
        node.setIsEnabled(true);
        node.setTimeoutMs(30000);
        node.setRetryCount(0);
        node.setUserId(userId);
        node.setCreatedAt(LocalDateTime.now());
        node.setUpdatedAt(LocalDateTime.now());
        return nodeRepository.save(node);
    }
    
    public List<ChatbotNode> getNodesByFlowId(Long flowId) {
        return nodeRepository.findByFlowId(flowId);
    }
    
    @Transactional
    public ChatbotNode updateNode(Long nodeId, String config, Integer positionX, Integer positionY,
            Boolean isEnabled, String description) {
        return nodeRepository.findById(nodeId).map(node -> {
            if (config != null) node.setConfig(config);
            if (positionX != null) node.setPositionX(positionX);
            if (positionY != null) node.setPositionY(positionY);
            if (isEnabled != null) node.setIsEnabled(isEnabled);
            if (description != null) node.setDescription(description);
            node.setUpdatedAt(LocalDateTime.now());
            return nodeRepository.save(node);
        }).orElse(null);
    }
    
    @Transactional
    public void deleteNode(Long nodeId) {
        edgeRepository.findBySourceNodeId(nodeId).forEach(edgeRepository::delete);
        edgeRepository.findByTargetNodeId(nodeId).forEach(edgeRepository::delete);
        nodeRepository.deleteById(nodeId);
    }
    
    @Transactional
    public ChatbotEdge addEdge(Long flowId, Long sourceNodeId, Long targetNodeId,
            String edgeType, String conditionExpr, Long userId) {
        ChatbotEdge edge = new ChatbotEdge();
        edge.setFlowId(flowId);
        edge.setSourceNodeId(sourceNodeId);
        edge.setTargetNodeId(targetNodeId);
        edge.setEdgeType(edgeType != null ? edgeType : "DEFAULT");
        edge.setConditionExpr(conditionExpr);
        edge.setIsEnabled(true);
        edge.setUserId(userId);
        edge.setCreatedAt(LocalDateTime.now());
        edge.setUpdatedAt(LocalDateTime.now());
        return edgeRepository.save(edge);
    }
    
    public List<ChatbotEdge> getEdgesByFlowId(Long flowId) {
        return edgeRepository.findByFlowId(flowId);
    }
    
    @Transactional
    public void deleteEdge(Long edgeId) {
        edgeRepository.deleteById(edgeId);
    }
    
    public Map<String, Object> getFlowGraph(Long flowId) {
        Map<String, Object> graph = new HashMap<>();
        List<ChatbotNode> nodes = nodeRepository.findByFlowId(flowId);
        List<ChatbotEdge> edges = edgeRepository.findByFlowId(flowId);
        graph.put("nodes", nodes);
        graph.put("edges", edges);
        return graph;
    }
    
    // Intent management
    public List<ChatbotIntent> getIntentsByFlowId(Long flowId) {
        return intentRepository.findByFlowId(flowId);
    }
    
    @Transactional
    public ChatbotIntent createIntent(Long flowId, String intentKey, String intentName,
            String patterns, Integer priority, String responseTemplate, Long userId) {
        ChatbotIntent intent = new ChatbotIntent();
        intent.setFlowId(flowId);
        intent.setIntentKey(intentKey);
        intent.setIntentName(intentName);
        intent.setPatterns(patterns);
        intent.setPriority(priority != null ? priority : 0);
        intent.setResponseTemplate(responseTemplate);
        intent.setIsActive(true);
        intent.setMatchCount(0);
        intent.setSuccessCount(0);
        intent.setUserId(userId);
        intent.setCreatedAt(LocalDateTime.now());
        intent.setUpdatedAt(LocalDateTime.now());
        return intentRepository.save(intent);
    }
    
    // Entity management
    public List<ChatbotEntity> getEntitiesByFlowId(Long flowId) {
        return entityRepository.findByFlowId(flowId);
    }
    
    @Transactional
    public ChatbotEntity createEntity(Long flowId, String entityKey, String entityName,
            String entityType, String extractionRule, String regexPattern, Long userId) {
        ChatbotEntity entity = new ChatbotEntity();
        entity.setFlowId(flowId);
        entity.setEntityKey(entityKey);
        entity.setEntityName(entityName);
        entity.setEntityType(entityType != null ? entityType : "CUSTOM");
        entity.setExtractionRule(extractionRule);
        entity.setRegexPattern(regexPattern);
        entity.setIsRequired(false);
        entity.setUserId(userId);
        entity.setCreatedAt(LocalDateTime.now());
        entity.setUpdatedAt(LocalDateTime.now());
        return entityRepository.save(entity);
    }
}
