package com.aimanage.ws;

import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArraySet;

@Component
public class CollaborationHandler extends TextWebSocketHandler {
    
    // tableName -> Set<WebSocketSession>
    private final Map<String, Set<WebSocketSession>> rooms = new ConcurrentHashMap<>();
    // sessionId -> session
    private final Map<String, WebSocketSession> sessions = new ConcurrentHashMap<>();
    // sessionId -> userId
    private final Map<String, String> sessionUsers = new ConcurrentHashMap<>();
    // sessionId -> tableName
    private final Map<String, String> sessionRooms = new ConcurrentHashMap<>();
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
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
            
            switch (type) {
                case "JOIN_ROOM":
                    handleJoinRoom(session, tableName, userId);
                    break;
                case "LEAVE_ROOM":
                    handleLeaveRoom(session, tableName);
                    break;
                case "CONFIG_UPDATE":
                    handleConfigUpdate(session, tableName, node);
                    break;
                case "PING":
                    sendPong(session);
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
            }
        }
        sessionUsers.remove(session.getId());
        sessions.remove(session.getId());
    }
    
    private void handleJoinRoom(WebSocketSession session, String tableName, String userId) {
        rooms.computeIfAbsent(tableName, k -> new CopyOnWriteArraySet<>()).add(session);
        sessionUsers.put(session.getId(), userId);
        sessionRooms.put(session.getId(), tableName);
        broadcastUserList(tableName);
    }
    
    private void handleLeaveRoom(WebSocketSession session, String tableName) {
        Set<WebSocketSession> room = rooms.get(tableName);
        if (room != null) {
            room.remove(session);
            sessionRooms.remove(session.getId());
            broadcastUserList(tableName);
        }
    }
    
    private void handleConfigUpdate(WebSocketSession session, String tableName, JsonNode node) {
        String userId = sessionUsers.getOrDefault(session.getId(), "unknown");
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
    
    private void broadcastUserList(String tableName) {
        Set<WebSocketSession> room = rooms.get(tableName);
        if (room == null || room.isEmpty()) return;
        
        StringBuilder usersJson = new StringBuilder("[");
        boolean first = true;
        for (WebSocketSession s : room) {
            String uid = sessionUsers.getOrDefault(s.getId(), "unknown");
            if (!first) usersJson.append(",");
            usersJson.append("{\"id\":\"").append(uid).append("\",\"name\":\"User-").append(uid).append("\"}");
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
