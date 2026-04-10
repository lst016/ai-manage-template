package com.aimanage.service;

import com.aimanage.entity.*;
import com.aimanage.repository.*;
import com.aimanage.dto.ChatbotExecuteRequest;
import com.aimanage.dto.ChatbotExecuteResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.*;
import java.util.regex.Pattern;
import java.util.regex.Matcher;

@Service
public class DialogueEngine {
    
    private final ChatbotFlowRepository flowRepository;
    private final ChatbotNodeRepository nodeRepository;
    private final ChatbotEdgeRepository edgeRepository;
    private final ChatbotSessionRepository sessionRepository;
    private final ChatbotMessageRepository messageRepository;
    private final ChatbotIntentRepository intentRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    public DialogueEngine(
            ChatbotFlowRepository flowRepository,
            ChatbotNodeRepository nodeRepository,
            ChatbotEdgeRepository edgeRepository,
            ChatbotSessionRepository sessionRepository,
            ChatbotMessageRepository messageRepository,
            ChatbotIntentRepository intentRepository) {
        this.flowRepository = flowRepository;
        this.nodeRepository = nodeRepository;
        this.edgeRepository = edgeRepository;
        this.sessionRepository = sessionRepository;
        this.messageRepository = messageRepository;
        this.intentRepository = intentRepository;
    }
    
    @Transactional
    public ChatbotExecuteResponse execute(ChatbotExecuteRequest request) {
        ChatbotExecuteResponse response = new ChatbotExecuteResponse();
        long startTime = System.currentTimeMillis();
        
        try {
            // Get or create session
            ChatbotSession session = getOrCreateSession(request);
            Long flowId = request.getFlowId() != null ? request.getFlowId() : session.getFlowId();
            
            // Save user message
            saveMessage(session.getId(), request.getMessage(), "IN", null);
            
            // Find flow
            Optional<ChatbotFlow> flowOpt = flowRepository.findById(flowId);
            if (flowOpt.isEmpty()) {
                return buildErrorResponse(response, session.getSessionKey(), "Flow not found");
            }
            ChatbotFlow flow = flowOpt.get();
            
            // Execute flow
            Map<String, Object> variables = parseVariables(session.getVariables());
            Map<String, Object> context = parseVariables(session.getContext());
            if (request.getContext() != null) {
                context.putAll(request.getContext());
            }
            
            String userMessage = request.getMessage();
            
            // Find starting node (WELCOME type if first message, or INTENT match)
            ChatbotNode currentNode;
            if (session.getMessageCount() == 0) {
                currentNode = findNodeByType(flowId, "WELCOME");
            } else {
                currentNode = findMatchingIntentNode(flowId, userMessage, variables);
            }
            
            if (currentNode == null) {
                currentNode = findNodeByType(flowId, "WELCOME");
            }
            
            if (currentNode == null) {
                return buildErrorResponse(response, session.getSessionKey(), "No start node found");
            }
            
            // Process current node
            String botMessage = processNode(currentNode, userMessage, variables);
            
            // Save bot response
            saveMessage(session.getId(), botMessage, "OUT", currentNode.getId());
            
            // Update session
            session.setCurrentNodeId(currentNode.getId());
            session.setMessageCount(session.getMessageCount() + 2);
            session.setVariables(toJson(variables));
            session.setContext(toJson(context));
            session.setUpdatedAt(LocalDateTime.now());
            sessionRepository.save(session);
            
            // Determine next node
            ChatbotNode nextNode = findNextNode(currentNode.getId(), variables);
            
            // Build response
            response.setSessionKey(session.getSessionKey());
            response.setMessage(botMessage);
            response.setContentType("TEXT");
            response.setCurrentNodeId(nextNode != null ? nextNode.getId() : currentNode.getId());
            response.setSessionContext(context);
            response.setStatus("ACTIVE");
            response.setIsEnd(nextNode == null || "END".equals(nextNode.getNodeType()));
            
            if (response.getIsEnd()) {
                session.setStatus("COMPLETED");
                session.setEndAt(LocalDateTime.now());
                if (session.getStartAt() != null) {
                    session.setDurationSeconds(
                        (int) java.time.Duration.between(session.getStartAt(), session.getEndAt()).getSeconds()
                    );
                }
                sessionRepository.save(session);
                response.setStatus("COMPLETED");
                
                // Update flow stats
                flow.setExecutionCount(flow.getExecutionCount() + 1);
                flow.setUpdatedAt(LocalDateTime.now());
                flowRepository.save(flow);
            }
            
            return response;
            
        } catch (Exception e) {
            return buildErrorResponse(response, 
                request.getSessionKey() != null ? request.getSessionKey() : "unknown", 
                e.getMessage());
        }
    }
    
    private ChatbotSession getOrCreateSession(ChatbotExecuteRequest request) {
        if (request.getSessionKey() != null) {
            Optional<ChatbotSession> existing = sessionRepository.findBySessionKey(request.getSessionKey());
            if (existing.isPresent()) {
                return existing.get();
            }
        }
        
        ChatbotSession session = new ChatbotSession();
        session.setSessionKey(UUID.randomUUID().toString());
        session.setFlowId(request.getFlowId());
        session.setUserId(request.getUserId());
        session.setUserName(request.getUserName());
        session.setChannel(request.getChannel() != null ? request.getChannel() : "WEB");
        session.setStatus("ACTIVE");
        session.setMessageCount(0);
        session.setStartAt(LocalDateTime.now());
        session.setCreatedAt(LocalDateTime.now());
        session.setUpdatedAt(LocalDateTime.now());
        return sessionRepository.save(session);
    }
    
    private void saveMessage(Long sessionId, String content, String direction, Long nodeId) {
        ChatbotMessage msg = new ChatbotMessage();
        msg.setSessionId(sessionId);
        msg.setNodeId(nodeId);
        msg.setDirection(direction);
        msg.setContent(content);
        msg.setContentType("TEXT");
        msg.setIsError(false);
        msg.setCreatedAt(LocalDateTime.now());
        messageRepository.save(msg);
    }
    
    private ChatbotNode findNodeByType(Long flowId, String nodeType) {
        List<ChatbotNode> nodes = nodeRepository.findByFlowIdAndNodeType(flowId, nodeType);
        return nodes.isEmpty() ? null : nodes.get(0);
    }
    
    private ChatbotNode findMatchingIntentNode(Long flowId, String userMessage,
            Map<String, Object> variables) {
        List<ChatbotIntent> intents = intentRepository.findByFlowIdAndIsActive(flowId, true);
        
        // Sort by priority descending
        intents.sort((a, b) -> Integer.compare(
            b.getPriority() != null ? b.getPriority() : 0,
            a.getPriority() != null ? a.getPriority() : 0
        ));
        
        for (ChatbotIntent intent : intents) {
            try {
                JsonNode patterns = objectMapper.readTree(intent.getPatterns());
                if (patterns.isArray()) {
                    for (JsonNode pattern : patterns) {
                        String p = pattern.asText();
                        if (p.startsWith("regex:")) {
                            if (Pattern.matches(p.substring(6), userMessage)) {
                                return findNodeByType(flowId, "INTENT");
                            }
                        } else if (userMessage.toLowerCase().contains(p.toLowerCase())) {
                            // Update match count
                            intent.setMatchCount(intent.getMatchCount() + 1);
                            intentRepository.save(intent);
                            return findNodeByType(flowId, "INTENT");
                        }
                    }
                }
            } catch (Exception e) {
                // ignore
            }
        }
        return findNodeByType(flowId, "INTENT");
    }
    
    private String processNode(ChatbotNode node, String userMessage, Map<String, Object> variables) {
        try {
            if (node.getConfig() == null) {
                return "您好，有什么可以帮助您的？";
            }
            JsonNode config = objectMapper.readTree(node.getConfig());
            
            return switch (node.getNodeType()) {
                case "WELCOME" -> {
                    String text = config.has("text") ? config.get("text").asText() : "您好！";
                    yield text;
                }
                case "INTENT" -> {
                    String template = config.has("responseTemplate") ?
                        config.get("responseTemplate").asText() : "我明白了，请告诉我更多";
                    yield interpolate(template, variables);
                }
                case "RICH_RESPONSE" -> {
                    String text = config.has("text") ? config.get("text").asText() : "";
                    yield interpolate(text, variables);
                }
                case "CONDITION" -> {
                    String expr = config.has("expression") ? config.get("expression").asText() : "";
                    String trueText = config.has("trueText") ? config.get("trueText").asText() : "条件满足";
                    String falseText = config.has("falseText") ? config.get("falseText").asText() : "条件不满足";
                    yield evaluateCondition(expr, variables) ? trueText : falseText;
                }
                case "BRANCH" -> {
                    String defaultText = config.has("defaultText") ?
                        config.get("defaultText").asText() : "请选择选项";
                    yield defaultText;
                }
                case "ACTION" -> {
                    String actionType = config.has("actionType") ?
                        config.get("actionType").asText() : "NONE";
                    String resultText = config.has("resultText") ?
                        config.get("resultText").asText() : "操作完成";
                    yield resultText;
                }
                case "END" -> {
                    String endText = config.has("text") ? config.get("text").asText() : "再见！";
                    yield endText;
                }
                default -> "收到您的消息了";
            };
        } catch (Exception e) {
            return "收到您的消息了";
        }
    }
    
    private boolean evaluateCondition(String expr, Map<String, Object> variables) {
        try {
            if (expr == null || expr.isEmpty()) return true;
            // Simple condition evaluation: var == value, var > value, etc.
            for (Map.Entry<String, Object> entry : variables.entrySet()) {
                String key = entry.getKey();
                Object val = entry.getValue();
                String condition = expr.replace(key,
                    val != null ? "\"" + val.toString() + "\"" : "null");
                // Very basic eval - just check for existence
                if (expr.contains(key)) {
                    return variables.containsKey(key) && variables.get(key) != null;
                }
            }
            return true;
        } catch (Exception e) {
            return true;
        }
    }
    
    private String interpolate(String template, Map<String, Object> variables) {
        if (template == null) return "";
        String result = template;
        for (Map.Entry<String, Object> entry : variables.entrySet()) {
            result = result.replace("{{" + entry.getKey() + "}}",
                entry.getValue() != null ? entry.getValue().toString() : "");
        }
        return result;
    }
    
    private ChatbotNode findNextNode(Long currentNodeId, Map<String, Object> variables) {
        List<ChatbotEdge> edges = edgeRepository.findBySourceNodeId(currentNodeId);
        for (ChatbotEdge edge : edges) {
            if (!Boolean.TRUE.equals(edge.getIsEnabled())) continue;
            
            // For CONDITION edges, evaluate the condition
            if ("CONDITION".equals(edge.getEdgeType()) || "TRUE".equals(edge.getEdgeType())
                    || "FALSE".equals(edge.getEdgeType())) {
                if (evaluateCondition(edge.getConditionExpr(), variables)) {
                    return nodeRepository.findById(edge.getTargetNodeId()).orElse(null);
                }
            } else {
                return nodeRepository.findById(edge.getTargetNodeId()).orElse(null);
            }
        }
        return null;
    }
    
    private Map<String, Object> parseVariables(String json) {
        if (json == null || json.isEmpty()) return new HashMap<>();
        try {
            return objectMapper.readValue(json, Map.class);
        } catch (Exception e) {
            return new HashMap<>();
        }
    }
    
    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            return "{}";
        }
    }
    
    private ChatbotExecuteResponse buildErrorResponse(ChatbotExecuteResponse response,
            String sessionKey, String error) {
        response.setSessionKey(sessionKey);
        response.setMessage("抱歉，发生了错误：" + error);
        response.setContentType("TEXT");
        response.setStatus("ERROR");
        response.setIsEnd(true);
        return response;
    }
    
    public List<ChatbotMessage> getSessionHistory(String sessionKey) {
        return sessionRepository.findBySessionKey(sessionKey)
            .map(session -> messageRepository.findBySessionIdOrderByCreatedAtAsc(session.getId()))
            .orElse(Collections.emptyList());
    }
}
