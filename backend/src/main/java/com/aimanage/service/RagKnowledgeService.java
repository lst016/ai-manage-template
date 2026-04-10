package com.aimanage.service;

import com.aimanage.entity.KnowledgeBase;
import com.aimanage.entity.KnowledgeDocument;
import com.aimanage.repository.KnowledgeBaseRepository;
import com.aimanage.repository.KnowledgeDocumentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.Base64;

@Service
public class RagKnowledgeService {
    
    @Autowired
    private KnowledgeBaseRepository kbRepository;
    
    @Autowired
    private KnowledgeDocumentRepository docRepository;
    
    // Knowledge Base CRUD
    public List<KnowledgeBase> findAllKb() {
        return kbRepository.findAll();
    }
    
    public KnowledgeBase findKbById(Long id) {
        return kbRepository.findById(id).orElse(null);
    }
    
    public KnowledgeBase createKb(KnowledgeBase kb) {
        kb.setIsActive(true);
        kb.setDocumentCount(0);
        kb.setTotalTokens(0);
        kb.setVectorDimension(1024);
        kb.setCreatedAt(LocalDateTime.now());
        kb.setUpdatedAt(LocalDateTime.now());
        return kbRepository.save(kb);
    }
    
    public KnowledgeBase updateKb(Long id, KnowledgeBase kb) {
        KnowledgeBase existing = findKbById(id);
        if (existing == null) return null;
        existing.setName(kb.getName());
        existing.setDescription(kb.getDescription());
        existing.setEmbeddingModel(kb.getEmbeddingModel());
        existing.setUpdatedAt(LocalDateTime.now());
        return kbRepository.save(existing);
    }
    
    public void deleteKb(Long id) {
        kbRepository.deleteById(id);
    }
    
    // Knowledge Document CRUD
    public List<KnowledgeDocument> findDocsByKb(Long kbId) {
        return docRepository.findByKnowledgeBaseId(kbId);
    }
    
    public KnowledgeDocument createDoc(KnowledgeDocument doc) {
        // 计算内容哈希
        doc.setContentHash(hashContent(doc.getContent()));
        // 估算 token
        doc.setTokenCount(estimateTokens(doc.getContent()));
        doc.setStatus("completed"); // 直接完成（简化处理）
        doc.setCreatedAt(LocalDateTime.now());
        doc.setUpdatedAt(LocalDateTime.now());
        KnowledgeDocument saved = docRepository.save(doc);
        
        // 更新 KB 统计
        updateKbStats(doc.getKnowledgeBaseId());
        return saved;
    }
    
    public KnowledgeDocument updateDoc(Long id, KnowledgeDocument doc) {
        KnowledgeDocument existing = docRepository.findById(id).orElse(null);
        if (existing == null) return null;
        existing.setTitle(doc.getTitle());
        existing.setContent(doc.getContent());
        existing.setContentHash(hashContent(doc.getContent()));
        existing.setMetadata(doc.getMetadata());
        existing.setTokenCount(estimateTokens(doc.getContent()));
        existing.setUpdatedAt(LocalDateTime.now());
        return docRepository.save(existing);
    }
    
    public void deleteDoc(Long id) {
        KnowledgeDocument doc = docRepository.findById(id).orElse(null);
        if (doc != null) {
            Long kbId = doc.getKnowledgeBaseId();
            docRepository.deleteById(id);
            updateKbStats(kbId);
        }
    }
    
    // 搜索（简化版：关键词匹配）
    public List<KnowledgeDocument> search(Long kbId, String query, int limit) {
        List<KnowledgeDocument> docs = docRepository.findByKnowledgeBaseIdAndStatus(kbId, "completed");
        // 简单关键词匹配评分
        String[] keywords = query.toLowerCase().split("\\s+");
        Map<Long, Integer> scores = new HashMap<>();
        for (KnowledgeDocument doc : docs) {
            int score = 0;
            String content = doc.getContent().toLowerCase();
            String title = doc.getTitle().toLowerCase();
            for (String kw : keywords) {
                if (content.contains(kw)) score += 2;
                if (title.contains(kw)) score += 3;
            }
            if (score > 0) scores.put(doc.getId(), score);
        }
        return docs.stream()
            .filter(d -> scores.containsKey(d.getId()))
            .sorted((a, b) -> Integer.compare(scores.get(b.getId()), scores.get(a.getId())))
            .limit(limit)
            .toList();
    }
    
    // 私有方法
    private void updateKbStats(Long kbId) {
        KnowledgeBase kb = findKbById(kbId);
        if (kb == null) return;
        List<KnowledgeDocument> docs = docRepository.findByKnowledgeBaseId(kbId);
        kb.setDocumentCount(docs.size());
        kb.setTotalTokens(docs.stream().mapToInt(d -> d.getTokenCount() != null ? d.getTokenCount() : 0).sum());
        kb.setUpdatedAt(LocalDateTime.now());
        kbRepository.save(kb);
    }
    
    private String hashContent(String content) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(content.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hash);
        } catch (Exception e) {
            return "";
        }
    }
    
    private int estimateTokens(String text) {
        if (text == null) return 0;
        return text.length() / 2;
    }
}
