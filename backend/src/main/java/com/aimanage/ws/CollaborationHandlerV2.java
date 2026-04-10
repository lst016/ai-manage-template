package com.aimanage.ws;

import com.aimanage.service.CollabService;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArraySet;

@Component
public class CollaborationHandlerV2 extends TextWebSocketHandler {
    
    // tableName -> Set<WebSocketSession>
    private final Map<String, Set<WebSocketSession>> rooms = new ConcurrentHashMap<>();
    // sessionId -> session
    private final Map<String, WebSocketSession> sessions = new ConcurrentHashMap<>();
    // sessionId -> userId
    private final Map<String, String> sessionUsers = new ConcurrentHashMap<>();
    // sessionId -> tableName
    private final Map<String, String> sessionRooms = new ConcurrentHashMap<>();
    // sessionId -> userName
    private final Map<String, String> sessionUserNames = new ConcurrentHashMap<>();
    // sessionId -> CollabService (injected later via setter)
    private final Map<String, CollabService> sessionServices = new ConcurrentHashMap<>();
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    public void setCollabService(CollabService collabService) {
        // Store reference for OT operations - note: can't inject directly in WebSocketHandler
        // We'll use a thread-local or pass through message
    }
    
    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        sessions.put(session.getId(), session);
    }
    
    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        try {
            JsonNode node = objectMapper.readTree(message.getPayload());
            String type = node.has("type") ? node.get("type").asText() : "";
            String tableName = node.has("tableName") ? node.get("tableName").asText() : "";
            String userId = node.has("userId") ? node.get("userId").asText() : session.getId();
            String userName = node.has("userName") ? node.get("userName").asText() : "User-" + userId;
            
            switch (type) {
                case "JOIN_ROOM":
                    handleJoinRoom(session, tableName, userId, userName);
                    break;
                case "LEAVE_ROOM":
                    handleLeaveRoom(session, tableName);
                    break;
                case "CONFIG_UPDATE":
                    handleConfigUpdate(session, tableName, node, userId);
                    break;
                case "OT_OPERATION":
                    handleOTOperation(session, tableName, node, userId, userName);
                    break;
                case "GET_SINCE":
                    handleGetSince(session, tableName, node, userId);
                    break;
                case "PING":
                    sendPong(session);
                    break;
                case "CURSOR_MOVE":
                    handleCursorMove(session, tableName, node, userId, userName);
                    break;
                case "LOCK_REQUEST":
                    handleLockRequest(session, tableName, node, userId);
                    break;
                case "LOCK_RELEASE":
                    handleLockRelease(session, tableName, node, userId);
                    break;
                default:
                    break;
            }
        } catch (Exception e) {
            // ignore malformed messages
        }
    }
    
    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        String tableName = sessionRooms.remove(session.getId());
        if (tableName != null) {
            Set<WebSocketSession> room = rooms.get(tableName);
            if (room != null) {
                room.remove(session);
                broadcastUserList(tableName);
                broadcastCursorRemove(session.getId(), tableName);
            }
        }
        sessionUsers.remove(session.getId());
        sessionUserNames.remove(session.getId());
        sessions.remove(session.getId());
    }
    
    private void handleJoinRoom(WebSocketSession session, String tableName, String userId, String userName) {
        rooms.computeIfAbsent(tableName, k -> new CopyOnWriteArraySet<>()).add(session);
        sessionUsers.put(session.getId(), userId);
        sessionUserNames.put(session.getId(), userName);
        sessionRooms.put(session.getId(), tableName);
        broadcastUserList(tableName);
        broadcastJoinNotification(session.getId(), tableName, userId, userName);
    }
    
    private void handleLeaveRoom(WebSocketSession session, String tableName) {
        Set<WebSocketSession> room = rooms.get(tableName);
        if (room != null) {
            room.remove(session);
            sessionRooms.remove(session.getId());
            broadcastUserList(tableName);
            broadcastCursorRemove(session.getId(), tableName);
        }
    }
    
    private void handleConfigUpdate(WebSocketSession session, String tableName, JsonNode node, String userId) {
        try {
            String payload = objectMapper.writeValueAsString(node.get("payload"));
            String updateMsg = String.format(
                "{\"type\":\"CONFIG_UPDATE\",\"tableName\":\"%s\",\"userId\":\"%s\",\"payload\":%s,\"timestamp\":%d}",
                tableName, userId, payload, System.currentTimeMillis()
            );
            broadcast(tableName, new TextMessage(updateMsg), session);
        } catch (Exception e) {
            // ignore
        }
    }
    
    private void handleOTOperation(WebSocketSession session, String tableName, JsonNode node,
            String userId, String userName) {
        // OT Operation broadcast (simplified - server doesn't transform, just relays)
        try {
            String operationType = node.has("operationType") ? node.get("operationType").asText() : "UPDATE";
            Integer baseVersion = node.has("baseVersion") ? node.get("baseVersion").asInt() : 0;
            String path = node.has("path") ? node.get("path").asText() : "";
            String opData = node.has("operationData") ? objectMapper.writeValueAsString(node.get("operationData")) : "{}";
            String clientId = node.has("clientId") ? node.get("clientId").asText() : "";
            Long timestamp = node.has("timestamp") ? node.get("timestamp").asLong() : System.currentTimeMillis();
            
            // Broadcast to all other clients
            String otMsg = String.format(
                "{\"type\":\"OT_OPERATION\",\"tableName\":\"%s\",\"userId\":\"%s\",\"userName\":\"%s\"," +
                "\"operationType\":\"%s\",\"baseVersion\":%d,\"path\":\"%s\",\"operationData\":%s," +
                "\"clientId\":\"%s\",\"timestamp\":%d}",
                tableName, userId, userName, operationType, baseVersion, path, opData, clientId, timestamp
            );
            broadcast(tableName, new TextMessage(otMsg), session);
            
            // Send ACK to sender
            String ack = String.format(
                "{\"type\":\"OT_ACK\",\"tableName\":\"%s\",\"baseVersion\":%d,\"clientId\":\"%s\",\"timestamp\":%d}",
                tableName, baseVersion, clientId, System.currentTimeMillis()
            );
            if (session.isOpen()) {
                session.sendMessage(new TextMessage(ack));
            }
        } catch (Exception e) {
            // ignore
        }
    }
    
    private void handleGetSince(WebSocketSession session, String tableName, JsonNode node, String userId) {
        // Get operations since version - broadcast request for sync
        Integer sinceVersion = node.has("sinceVersion") ? node.get("sinceVersion").asInt() : 0;
        try {
            String syncMsg = String.format(
                "{\"type\":\"SYNC_REQUEST\",\"tableName\":\"%s\",\"userId\":\"%s\",\"sinceVersion\":%d,\"timestamp\":%d}",
                tableName, userId, sinceVersion, System.currentTimeMillis()
            );
            // In a real implementation, this would fetch from DB and send back
            // For now, just acknowledge
            if (session.isOpen()) {
                session.sendMessage(new TextMessage(String.format(
                    "{\"type\":\"SYNC_ACK\",\"tableName\":\"%s\",\"sinceVersion\":%d,\"timestamp\":%d}",
                    tableName, sinceVersion, System.currentTimeMillis()
                )));
            }
        } catch (Exception e) {
            // ignore
        }
    }
    
    private void handleCursorMove(WebSocketSession session, String tableName, JsonNode node,
            String userId, String userName) {
        try {
            Double x = node.has("x") ? node.get("x").asDouble() : 0.0;
            Double y = node.has("y") ? node.get("y").asDouble() : 0.0;
            String element = node.has("element") ? node.get("element").asText() : "";
            
            String cursorMsg = String.format(
                "{\"type\":\"CURSOR_MOVE\",\"tableName\":\"%s\",\"userId\":\"%s\",\"userName\":\"%s\"," +
                "\"x\":%.2f,\"y\":%.2f,\"element\":\"%s\",\"timestamp\":%d}",
                tableName, userId, userName, x, y, element, System.currentTimeMillis()
            );
            broadcast(tableName, new TextMessage(cursorMsg), null);
        } catch (Exception e) {
            // ignore
        }
    }
    
    private void handleLockRequest(WebSocketSession session, String tableName, JsonNode node, String userId) {
        try {
            int ttl = node.has("ttl") ? node.get("ttl").asInt() : 30;
            // Optimistic lock response
            String lockMsg = String.format(
                "{\"type\":\"LOCK_GRANTED\",\"tableName\":\"%s\",\"userId\":\"%s\",\"ttl\":%d,\"timestamp\":%d}",
                tableName, userId, ttl, System.currentTimeMillis()
            );
            if (session.isOpen()) {
                session.sendMessage(new TextMessage(lockMsg));
            }
        } catch (Exception e) {
            // ignore
        }
    }
    
    private void handleLockRelease(WebSocketSession session, String tableName, JsonNode node, String userId) {
        try {
            String releaseMsg = String.format(
                "{\"type\":\"LOCK_RELEASED\",\"tableName\":\"%s\",\"userId\":\"%s\",\"timestamp\":%d}",
                tableName, userId, System.currentTimeMillis()
            );
            broadcast(tableName, new TextMessage(releaseMsg), null);
        } catch (Exception e) {
            // ignore
        }
    }
    
    private void broadcastUserList(String tableName) {
        Set<WebSocketSession> room = rooms.get(tableName);
        if (room == null || room.isEmpty()) return;
        
        StringBuilder usersJson = new StringBuilder("[");
        boolean first = true;
        for (WebSocketSession s : room) {
            String uid = sessionUsers.getOrDefault(s.getId(), "unknown");
            String name = sessionUserNames.getOrDefault(s.getId(), "User-" + uid);
            if (!first) usersJson.append(",");
            usersJson.append("{\"id\":\"").append(uid).append("\",\"name\":\"").append(name).append("\"}");
            first = false;
        }
        usersJson.append("]");
        
        String msg = String.format(
            "{\"type\":\"USER_LIST\",\"tableName\":\"%s\",\"payload\":{\"users\":%s},\"timestamp\":%d}",
            tableName, usersJson.toString(), System.currentTimeMillis()
        );
        
        final String finalMsg = msg;
        room.forEach(s -> {
            if (s.isOpen()) {
                try { s.sendMessage(new TextMessage(finalMsg)); } catch (Exception e) {}
            }
        });
    }
    
    private void broadcastJoinNotification(String sessionId, String tableName, String userId, String userName) {
        Set<WebSocketSession> room = rooms.get(tableName);
        if (room == null) return;
        
        String msg = String.format(
            "{\"type\":\"USER_JOINED\",\"tableName\":\"%s\",\"userId\":\"%s\",\"userName\":\"%s\",\"timestamp\":%d}",
            tableName, userId, userName, System.currentTimeMillis()
        );
        
        room.forEach(s -> {
            if (s.isOpen() && !s.getId().equals(sessionId)) {
                try { s.sendMessage(new TextMessage(msg)); } catch (Exception e) {}
            }
        });
    }
    
    private void broadcastCursorRemove(String sessionId, String tableName) {
        Set<WebSocketSession> room = rooms.get(tableName);
        if (room == null) return;
        
        String uid = sessionUsers.getOrDefault(sessionId, "unknown");
        String msg = String.format(
            "{\"type\":\"CURSOR_REMOVE\",\"tableName\":\"%s\",\"userId\":\"%s\",\"timestamp\":%d}",
            tableName, uid, System.currentTimeMillis()
        );
        
        room.forEach(s -> {
            if (s.isOpen()) {
                try { s.sendMessage(new TextMessage(msg)); } catch (Exception e) {}
            }
        });
    }
    
    private void sendPong(WebSocketSession session) {
        try {
            if (session.isOpen()) {
                session.sendMessage(new TextMessage("{\"type\":\"PONG\",\"timestamp\":" + System.currentTimeMillis() + "}"));
            }
        } catch (Exception e) {}
    }
    
    private void broadcast(String tableName, TextMessage message, WebSocketSession exclude) {
        Set<WebSocketSession> room = rooms.get(tableName);
        if (room != null) {
            room.forEach(s -> {
                if (s.isOpen() && !s.equals(exclude)) {
                    try { s.sendMessage(message); } catch (Exception e) {}
                }
            });
        }
    }
}
