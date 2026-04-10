package com.aimanage.controller;

import com.aimanage.entity.*;
import com.aimanage.service.ChatbotBuilderService;
import com.aimanage.service.DialogueEngine;
import com.aimanage.dto.ChatbotExecuteRequest;
import com.aimanage.dto.ChatbotExecuteResponse;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/chatbot")
public class ChatbotBuilderController {
    
    private final ChatbotBuilderService builderService;
    private final DialogueEngine dialogueEngine;
    
    public ChatbotBuilderController(ChatbotBuilderService builderService, DialogueEngine dialogueEngine) {
        this.builderService = builderService;
        this.dialogueEngine = dialogueEngine;
    }
    
    // ==================== Flow Management ====================
    @PostMapping("/flows")
    public Map<String, Object> createFlow(@RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            String name = (String) body.get("name");
            String description = (String) body.get("description");
            String flowKey = (String) body.get("flowKey");
            Long userId = body.get("userId") != null ?
                ((Number) body.get("userId")).longValue() : 0L;
            
            ChatbotFlow flow = builderService.createFlow(name, description, flowKey, userId);
            result.put("success", true);
            result.put("data", flow);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @GetMapping("/flows")
    public Map<String, Object> getAllFlows() {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", builderService.getAllFlows());
        return result;
    }
    
    @GetMapping("/flows/{id}")
    public Map<String, Object> getFlowById(@PathVariable Long id) {
        Map<String, Object> result = new HashMap<>();
        Optional<ChatbotFlow> flow = builderService.getFlowById(id);
        result.put("success", flow.isPresent());
        flow.ifPresent(f -> result.put("data", f));
        return result;
    }
    
    @GetMapping("/flows/key/{flowKey}")
    public Map<String, Object> getFlowByKey(@PathVariable String flowKey) {
        Map<String, Object> result = new HashMap<>();
        Optional<ChatbotFlow> flow = builderService.getFlowByKey(flowKey);
        result.put("success", flow.isPresent());
        flow.ifPresent(f -> result.put("data", f));
        return result;
    }
    
    @PutMapping("/flows/{id}")
    public Map<String, Object> updateFlow(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            ChatbotFlow flow = builderService.updateFlow(id,
                (String) body.get("name"),
                (String) body.get("description"),
                (String) body.get("status"),
                (String) body.get("variables"),
                (String) body.get("settings"));
            result.put("success", flow != null);
            if (flow != null) result.put("data", flow);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @DeleteMapping("/flows/{id}")
    public Map<String, Object> deleteFlow(@PathVariable Long id) {
        Map<String, Object> result = new HashMap<>();
        try {
            builderService.deleteFlow(id);
            result.put("success", true);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    // ==================== Node Management ====================
    @PostMapping("/flows/{flowId}/nodes")
    public Map<String, Object> addNode(@PathVariable Long flowId, @RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            String nodeKey = (String) body.get("nodeKey");
            String nodeType = (String) body.get("nodeType");
            Integer posX = body.get("positionX") != null ? ((Number) body.get("positionX")).intValue() : 0;
            Integer posY = body.get("positionY") != null ? ((Number) body.get("positionY")).intValue() : 0;
            String config = (String) body.get("config");
            Long userId = body.get("userId") != null ?
                ((Number) body.get("userId")).longValue() : 0L;
            
            ChatbotNode node = builderService.addNode(flowId, nodeKey, nodeType, posX, posY, config, userId);
            result.put("success", true);
            result.put("data", node);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @GetMapping("/flows/{flowId}/nodes")
    public Map<String, Object> getNodes(@PathVariable Long flowId) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", builderService.getNodesByFlowId(flowId));
        return result;
    }
    
    @PutMapping("/nodes/{nodeId}")
    public Map<String, Object> updateNode(@PathVariable Long nodeId, @RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            ChatbotNode node = builderService.updateNode(nodeId,
                (String) body.get("config"),
                body.get("positionX") != null ? ((Number) body.get("positionX")).intValue() : null,
                body.get("positionY") != null ? ((Number) body.get("positionY")).intValue() : null,
                (Boolean) body.get("isEnabled"),
                (String) body.get("description"));
            result.put("success", node != null);
            if (node != null) result.put("data", node);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @DeleteMapping("/nodes/{nodeId}")
    public Map<String, Object> deleteNode(@PathVariable Long nodeId) {
        Map<String, Object> result = new HashMap<>();
        try {
            builderService.deleteNode(nodeId);
            result.put("success", true);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    // ==================== Edge Management ====================
    @PostMapping("/flows/{flowId}/edges")
    public Map<String, Object> addEdge(@PathVariable Long flowId, @RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            Long sourceNodeId = ((Number) body.get("sourceNodeId")).longValue();
            Long targetNodeId = ((Number) body.get("targetNodeId")).longValue();
            String edgeType = (String) body.get("edgeType");
            String conditionExpr = (String) body.get("conditionExpr");
            Long userId = body.get("userId") != null ?
                ((Number) body.get("userId")).longValue() : 0L;
            
            ChatbotEdge edge = builderService.addEdge(flowId, sourceNodeId, targetNodeId, edgeType, conditionExpr, userId);
            result.put("success", true);
            result.put("data", edge);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @GetMapping("/flows/{flowId}/edges")
    public Map<String, Object> getEdges(@PathVariable Long flowId) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", builderService.getEdgesByFlowId(flowId));
        return result;
    }
    
    @DeleteMapping("/edges/{edgeId}")
    public Map<String, Object> deleteEdge(@PathVariable Long edgeId) {
        Map<String, Object> result = new HashMap<>();
        try {
            builderService.deleteEdge(edgeId);
            result.put("success", true);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    // ==================== Graph ====================
    @GetMapping("/flows/{flowId}/graph")
    public Map<String, Object> getFlowGraph(@PathVariable Long flowId) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", builderService.getFlowGraph(flowId));
        return result;
    }
    
    // ==================== Intent Management ====================
    @GetMapping("/flows/{flowId}/intents")
    public Map<String, Object> getIntents(@PathVariable Long flowId) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", builderService.getIntentsByFlowId(flowId));
        return result;
    }
    
    @PostMapping("/flows/{flowId}/intents")
    public Map<String, Object> createIntent(@PathVariable Long flowId, @RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            String intentKey = (String) body.get("intentKey");
            String intentName = (String) body.get("intentName");
            String patterns = (String) body.get("patterns");
            Integer priority = body.get("priority") != null ?
                ((Number) body.get("priority")).intValue() : 0;
            String responseTemplate = (String) body.get("responseTemplate");
            Long userId = body.get("userId") != null ?
                ((Number) body.get("userId")).longValue() : 0L;
            
            ChatbotIntent intent = builderService.createIntent(flowId, intentKey, intentName,
                patterns, priority, responseTemplate, userId);
            result.put("success", true);
            result.put("data", intent);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    // ==================== Entity Management ====================
    @GetMapping("/flows/{flowId}/entities")
    public Map<String, Object> getEntities(@PathVariable Long flowId) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", builderService.getEntitiesByFlowId(flowId));
        return result;
    }
    
    @PostMapping("/flows/{flowId}/entities")
    public Map<String, Object> createEntity(@PathVariable Long flowId, @RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            String entityKey = (String) body.get("entityKey");
            String entityName = (String) body.get("entityName");
            String entityType = (String) body.get("entityType");
            String extractionRule = (String) body.get("extractionRule");
            String regexPattern = (String) body.get("regexPattern");
            Long userId = body.get("userId") != null ?
                ((Number) body.get("userId")).longValue() : 0L;
            
            ChatbotEntity entity = builderService.createEntity(flowId, entityKey, entityName,
                entityType, extractionRule, regexPattern, userId);
            result.put("success", true);
            result.put("data", entity);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    // ==================== Dialogue Execution ====================
    @PostMapping("/execute")
    public ChatbotExecuteResponse execute(@RequestBody ChatbotExecuteRequest request) {
        return dialogueEngine.execute(request);
    }
    
    @GetMapping("/sessions/{sessionKey}/history")
    public Map<String, Object> getSessionHistory(@PathVariable String sessionKey) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", dialogueEngine.getSessionHistory(sessionKey));
        return result;
    }
}
