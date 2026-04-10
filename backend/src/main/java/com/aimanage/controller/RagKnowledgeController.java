package com.aimanage.controller;

import com.aimanage.entity.KnowledgeBase;
import com.aimanage.entity.KnowledgeDocument;
import com.aimanage.service.RagKnowledgeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rag-knowledge")
@CrossOrigin(origins = "*")
public class RagKnowledgeController {
    
    @Autowired
    private RagKnowledgeService service;
    
    // Knowledge Base APIs
    @GetMapping("/kb/list")
    public ResponseEntity<?> listKb() {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.findAllKb()));
    }
    
    @GetMapping("/kb/{id}")
    public ResponseEntity<?> getKb(@PathVariable Long id) {
        KnowledgeBase kb = service.findKbById(id);
        if (kb == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(Map.of("code", 0, "data", kb));
    }
    
    @PostMapping("/kb/create")
    public ResponseEntity<?> createKb(@RequestBody KnowledgeBase kb) {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.createKb(kb), "message", "创建成功"));
    }
    
    @PutMapping("/kb/{id}")
    public ResponseEntity<?> updateKb(@PathVariable Long id, @RequestBody KnowledgeBase kb) {
        KnowledgeBase updated = service.updateKb(id, kb);
        if (updated == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(Map.of("code", 0, "data", updated, "message", "更新成功"));
    }
    
    @DeleteMapping("/kb/{id}")
    public ResponseEntity<?> deleteKb(@PathVariable Long id) {
        service.deleteKb(id);
        return ResponseEntity.ok(Map.of("code", 0, "message", "删除成功"));
    }
    
    // Knowledge Document APIs
    @GetMapping("/document/list")
    public ResponseEntity<?> listDocs(@RequestParam Long kbId) {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.findDocsByKb(kbId)));
    }
    
    @PostMapping("/document/create")
    public ResponseEntity<?> createDoc(@RequestBody KnowledgeDocument doc) {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.createDoc(doc), "message", "创建成功"));
    }
    
    @PutMapping("/document/{id}")
    public ResponseEntity<?> updateDoc(@PathVariable Long id, @RequestBody KnowledgeDocument doc) {
        KnowledgeDocument updated = service.updateDoc(id, doc);
        if (updated == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(Map.of("code", 0, "data", updated, "message", "更新成功"));
    }
    
    @DeleteMapping("/document/{id}")
    public ResponseEntity<?> deleteDoc(@PathVariable Long id) {
        service.deleteDoc(id);
        return ResponseEntity.ok(Map.of("code", 0, "message", "删除成功"));
    }
    
    // Search API
    @GetMapping("/search")
    public ResponseEntity<?> search(@RequestParam Long kbId, @RequestParam String q, @RequestParam(defaultValue = "5") int limit) {
        return ResponseEntity.ok(Map.of("code", 0, "data", service.search(kbId, q, limit)));
    }
}
