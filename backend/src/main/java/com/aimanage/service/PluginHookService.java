package com.aimanage.service;

import com.aimanage.entity.PluginHook;
import com.aimanage.repository.PluginHookRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class PluginHookService {
    
    @Autowired
    private PluginHookRepository pluginHookRepository;
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    // Supported hook types
    public static final String HOOK_PRE_CRUD = "PRE_CRUD";
    public static final String HOOK_POST_CRUD = "POST_CRUD";
    public static final String HOOK_PRE_SAVE = "PRE_SAVE";
    public static final String HOOK_POST_SAVE = "POST_SAVE";
    
    /**
     * Create a new plugin hook
     */
    @Transactional
    public PluginHook createHook(PluginHook hook) {
        validateHook(hook);
        hook.setCreatedAt(LocalDateTime.now());
        if (hook.getIsActive() == null) {
            hook.setIsActive(true);
        }
        if (hook.getPriority() == null) {
            hook.setPriority(0);
        }
        return pluginHookRepository.save(hook);
    }
    
    /**
     * Get hook by ID
     */
    public Optional<PluginHook> getHook(Long id) {
        return pluginHookRepository.findById(id);
    }
    
    /**
     * List all hooks
     */
    public List<PluginHook> listHooks() {
        return pluginHookRepository.findAll();
    }
    
    /**
     * List all active hooks ordered by priority
     */
    public List<PluginHook> listActiveHooks() {
        return pluginHookRepository.findByIsActiveTrueOrderByPriorityAsc();
    }
    
    /**
     * Update an existing hook
     */
    @Transactional
    public PluginHook updateHook(Long id, PluginHook updatedHook) {
        PluginHook existing = pluginHookRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Plugin hook not found: " + id));
        
        validateHook(updatedHook);
        
        existing.setName(updatedHook.getName());
        existing.setHookType(updatedHook.getHookType());
        existing.setTableName(updatedHook.getTableName());
        existing.setPluginId(updatedHook.getPluginId());
        existing.setHookConfig(updatedHook.getHookConfig());
        existing.setIsActive(updatedHook.getIsActive());
        existing.setPriority(updatedHook.getPriority());
        
        return pluginHookRepository.save(existing);
    }
    
    /**
     * Delete a hook
     */
    @Transactional
    public void deleteHook(Long id) {
        if (!pluginHookRepository.existsById(id)) {
            throw new RuntimeException("Plugin hook not found: " + id);
        }
        pluginHookRepository.deleteById(id);
    }
    
    /**
     * Execute hooks for a given type and table
     * Returns a list of execution results
     */
    public List<Map<String, Object>> executeHooks(String hookType, String tableName, Map<String, Object> context) {
        List<PluginHook> hooks = pluginHookRepository.findByHookTypeAndTableNameAndIsActiveTrue(hookType, tableName);
        List<Map<String, Object>> results = new ArrayList<>();
        
        for (PluginHook hook : hooks) {
            try {
                Map<String, Object> result = executeHook(hook, context);
                results.add(result);
            } catch (Exception e) {
                Map<String, Object> errorResult = new HashMap<>();
                errorResult.put("hookId", hook.getId());
                errorResult.put("hookName", hook.getName());
                errorResult.put("success", false);
                errorResult.put("error", e.getMessage());
                results.add(errorResult);
            }
        }
        
        return results;
    }
    
    /**
     * Execute hooks by plugin ID
     */
    public List<Map<String, Object>> executeHooksByPlugin(Long pluginId, Map<String, Object> context) {
        List<PluginHook> hooks = pluginHookRepository.findByPluginIdAndIsActiveTrue(pluginId);
        List<Map<String, Object>> results = new ArrayList<>();
        
        for (PluginHook hook : hooks) {
            try {
                Map<String, Object> result = executeHook(hook, context);
                results.add(result);
            } catch (Exception e) {
                Map<String, Object> errorResult = new HashMap<>();
                errorResult.put("hookId", hook.getId());
                errorResult.put("hookName", hook.getName());
                errorResult.put("success", false);
                errorResult.put("error", e.getMessage());
                results.add(errorResult);
            }
        }
        
        return results;
    }
    
    /**
     * Execute a single hook with its configuration
     */
    private Map<String, Object> executeHook(PluginHook hook, Map<String, Object> context) throws Exception {
        Map<String, Object> result = new HashMap<>();
        result.put("hookId", hook.getId());
        result.put("hookName", hook.getName());
        result.put("hookType", hook.getHookType());
        
        // Parse hook config
        Map<String, Object> hookConfig = parseHookConfig(hook.getHookConfig());
        result.put("config", hookConfig);
        
        // Simulate hook execution based on config
        // In a real implementation, this would invoke the actual plugin logic
        boolean enabled = (Boolean) hookConfig.getOrDefault("enabled", true);
        if (!enabled) {
            result.put("success", true);
            result.put("skipped", true);
            result.put("message", "Hook is disabled");
            return result;
        }
        
        // Apply transformations if defined
        String transformType = (String) hookConfig.get("transformType");
        if (transformType != null && context.containsKey("data")) {
            Object data = context.get("data");
            // Apply transformation logic based on type
            result.put("transformedData", applyTransform(transformType, data, hookConfig));
        }
        
        // Check if hook should block
        boolean blocking = (Boolean) hookConfig.getOrDefault("blocking", false);
        result.put("blocking", blocking);
        result.put("success", true);
        result.put("message", "Hook executed successfully");
        
        return result;
    }
    
    /**
     * Parse hook config JSON
     */
    private Map<String, Object> parseHookConfig(String hookConfig) {
        if (hookConfig == null || hookConfig.isEmpty()) {
            return new HashMap<>();
        }
        try {
            return objectMapper.readValue(hookConfig, Map.class);
        } catch (Exception e) {
            Map<String, Object> fallback = new HashMap<>();
            fallback.put("rawConfig", hookConfig);
            return fallback;
        }
    }
    
    /**
     * Apply data transformation based on type
     */
    private Object applyTransform(String transformType, Object data, Map<String, Object> config) {
        switch (transformType) {
            case "uppercase":
                if (data instanceof String) {
                    return ((String) data).toUpperCase();
                }
                break;
            case "lowercase":
                if (data instanceof String) {
                    return ((String) data).toLowerCase();
                }
                break;
            case "trim":
                if (data instanceof String) {
                    return ((String) data).trim();
                }
                break;
            case "hash":
                if (data instanceof String) {
                    return Integer.toHexString(data.hashCode());
                }
                break;
            case "mask":
                if (data instanceof String) {
                    String str = (String) data;
                    int visibleChars = (int) config.getOrDefault("visibleChars", 4);
                    if (str.length() <= visibleChars) {
                        return str;
                    }
                    return str.substring(0, visibleChars) + "****";
                }
                break;
            default:
                return data;
        }
        return data;
    }
    
    /**
     * Validate hook data
     */
    private void validateHook(PluginHook hook) {
        if (hook.getName() == null || hook.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Hook name is required");
        }
        if (hook.getHookType() == null || hook.getHookType().trim().isEmpty()) {
            throw new IllegalArgumentException("Hook type is required");
        }
        String validTypes = HOOK_PRE_CRUD + ", " + HOOK_POST_CRUD + ", " + HOOK_PRE_SAVE + ", " + HOOK_POST_SAVE;
        if (!validTypes.contains(hook.getHookType())) {
            throw new IllegalArgumentException("Invalid hook type. Must be one of: " + validTypes);
        }
    }
}
