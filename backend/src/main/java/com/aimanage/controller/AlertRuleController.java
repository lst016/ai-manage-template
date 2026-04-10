package com.aimanage.controller;

import com.aimanage.entity.AlertRule;
import com.aimanage.service.ObservabilityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

/**
 * 告警规则控制器
 */
@RestController
@RequestMapping("/api/alert/rule")
@CrossOrigin(origins = "*")
public class AlertRuleController {
    
    @Autowired
    private ObservabilityService observabilityService;
    
    /**
     * 获取规则列表
     */
    @GetMapping("/list")
    public Result<List<AlertRule>> listRules() {
        return Result.success(observabilityService.getAlertRules());
    }
    
    /**
     * 获取单个规则
     */
    @GetMapping("/{id}")
    public Result<AlertRule> getRule(@PathVariable Long id) {
        return Result.success(observabilityService.getAlertRuleById(id));
    }
    
    /**
     * 创建规则
     */
    @PostMapping("/create")
    public Result<AlertRule> createRule(@RequestBody AlertRule rule) {
        AlertRule created = observabilityService.createAlertRule(rule);
        return Result.success(created);
    }
    
    /**
     * 更新规则
     */
    @PutMapping("/{id}")
    public Result<AlertRule> updateRule(@PathVariable Long id, @RequestBody AlertRule rule) {
        AlertRule updated = observabilityService.updateAlertRule(id, rule);
        return Result.success(updated);
    }
    
    /**
     * 删除规则
     */
    @DeleteMapping("/{id}")
    public Result<Void> deleteRule(@PathVariable Long id) {
        observabilityService.deleteAlertRule(id);
        return Result.success(null);
    }
    
    /**
     * 启停切换
     */
    @PostMapping("/{id}/toggle")
    public Result<AlertRule> toggleRule(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        Boolean enabled = body.get("enabled");
        if (enabled == null) {
            return Result.error("enabled参数不能为空");
        }
        AlertRule updated = observabilityService.toggleAlertRule(id, enabled);
        return Result.success(updated);
    }
}
