package com.aimanage.controller;

import com.aimanage.entity.PluginHook;
import com.aimanage.service.PluginHookService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/plugin-hook")
public class PluginHookController {
    
    @Autowired
    private PluginHookService pluginHookService;
    
    /**
     * List all plugin hooks
     */
    @GetMapping("/list")
    public List<PluginHook> list() {
        return pluginHookService.listHooks();
    }
    
    /**
     * List all active plugin hooks ordered by priority
     */
    @GetMapping("/active")
    public List<PluginHook> listActive() {
        return pluginHookService.listActiveHooks();
    }
    
    /**
     * Get a single plugin hook by ID
     */
    @GetMapping("/{id}")
    public PluginHook getById(@PathVariable Long id) {
        return pluginHookService.getHook(id)
            .orElseThrow(() -> new RuntimeException("Plugin hook not found: " + id));
    }
    
    /**
     * Create a new plugin hook
     */
    @PostMapping("/create")
    public PluginHook create(@RequestBody PluginHook hook) {
        return pluginHookService.createHook(hook);
    }
    
    /**
     * Update an existing plugin hook
     */
    @PutMapping("/{id}")
    public PluginHook update(@PathVariable Long id, @RequestBody PluginHook hook) {
        return pluginHookService.updateHook(id, hook);
    }
    
    /**
     * Delete a plugin hook
     */
    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id) {
        pluginHookService.deleteHook(id);
        return Map.of("success", true, "message", "Plugin hook deleted successfully");
    }
    
    /**
     * Execute hooks by type and table name
     * Useful for testing hooks manually
     */
    @PostMapping("/execute/{hookType}/{tableName}")
    public Map<String, Object> execute(
            @PathVariable String hookType,
            @PathVariable String tableName,
            @RequestBody(required = false) Map<String, Object> context) {
        
        if (context == null) {
            context = Map.of();
        }
        
        List<Map<String, Object>> results = pluginHookService.executeHooks(hookType, tableName, context);
        return Map.of(
            "success", true,
            "hookType", hookType,
            "tableName", tableName,
            "results", results
        );
    }
    
    /**
     * Execute hooks by plugin ID
     */
    @PostMapping("/execute/plugin/{pluginId}")
    public Map<String, Object> executeByPlugin(
            @PathVariable Long pluginId,
            @RequestBody(required = false) Map<String, Object> context) {
        
        if (context == null) {
            context = Map.of();
        }
        
        List<Map<String, Object>> results = pluginHookService.executeHooksByPlugin(pluginId, context);
        return Map.of(
            "success", true,
            "pluginId", pluginId,
            "results", results
        );
    }
}
