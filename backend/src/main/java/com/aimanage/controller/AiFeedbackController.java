package com.aimanage.controller;

import com.aimanage.entity.AiFeedback;
import com.aimanage.service.AiFeedbackService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai-feedback")
@CrossOrigin(origins = "*")
public class AiFeedbackController {
    
    @Autowired
    private AiFeedbackService aiFeedbackService;
    
    // 提交反馈
    @PostMapping("/submit")
    public ResponseEntity<AiFeedback> submit(@RequestBody AiFeedback feedback) {
        AiFeedback saved = aiFeedbackService.submitFeedback(feedback);
        return ResponseEntity.ok(saved);
    }
    
    // 获取反馈列表（分页）
    @GetMapping("/list")
    public ResponseEntity<Map<String, Object>> list(
            @RequestParam(required = false) String tableName,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(aiFeedbackService.listFeedbacks(tableName, page, size));
    }
    
    // 获取反馈统计
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats() {
        return ResponseEntity.ok(aiFeedbackService.getStats());
    }
    
    // 获取单条反馈
    @GetMapping("/{id}")
    public ResponseEntity<AiFeedback> getById(@PathVariable Long id) {
        AiFeedback feedback = aiFeedbackService.getById(id);
        if (feedback == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(feedback);
    }
    
    // 删除反馈
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        aiFeedbackService.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
