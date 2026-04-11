package com.aimanage.service;

import com.aimanage.entity.AgentMemory;
import com.aimanage.repository.AgentMemoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AgentMemoryService {
    @Autowired
    private AgentMemoryRepository memoryRepository;
    
    public List<AgentMemory> getAllMemories() {
        return memoryRepository.findAll();
    }

    public List<AgentMemory> getMemories(Long agentId) {
        return memoryRepository.findByAgentId(agentId);
    }
    
    public List<AgentMemory> getMemoriesByType(Long agentId, String memoryType) {
        return memoryRepository.findByAgentIdAndMemoryType(agentId, memoryType);
    }
    
    public List<AgentMemory> getImportantMemories(Long agentId) {
        return memoryRepository.findByAgentIdOrderByImportanceDesc(agentId);
    }
    
    public AgentMemory createMemory(Long agentId, String content, String memoryType, Integer importance, String tags) {
        AgentMemory memory = new AgentMemory();
        memory.setAgentId(agentId);
        memory.setContent(content);
        memory.setMemoryType(memoryType != null ? memoryType : "SHORT_TERM");
        memory.setImportance(importance != null ? importance : 0);
        memory.setTags(tags);
        memory.setCreatedAt(LocalDateTime.now());
        return memoryRepository.save(memory);
    }
    
    public AgentMemory updateMemory(Long id, String content, Integer importance, String tags) {
        AgentMemory memory = memoryRepository.findById(id).orElse(null);
        if (memory != null) {
            if (content != null) memory.setContent(content);
            if (importance != null) memory.setImportance(importance);
            if (tags != null) memory.setTags(tags);
            return memoryRepository.save(memory);
        }
        return null;
    }
    
    public void deleteMemory(Long id) {
        memoryRepository.deleteById(id);
    }
    
    public void accessMemory(Long id) {
        memoryRepository.findById(id).ifPresent(memory -> {
            memory.setLastAccessedAt(LocalDateTime.now());
            memoryRepository.save(memory);
        });
    }
    
    public List<AgentMemory> searchMemories(Long agentId, String keyword) {
        // Simple keyword search - in production would use vector similarity
        List<AgentMemory> all = memoryRepository.findByAgentId(agentId);
        if (keyword == null || keyword.isEmpty()) return all;
        List<AgentMemory> result = new ArrayList<>();
        for (AgentMemory m : all) {
            if (m.getContent() != null && m.getContent().contains(keyword)) {
                result.add(m);
            }
        }
        return result;
    }
}
