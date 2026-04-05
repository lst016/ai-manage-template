package com.aimanage.controller;

import com.aimanage.entity.PluginRegistry;
import com.aimanage.service.PluginService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/plugin")
@CrossOrigin(origins = "*")
public class PluginController {
    
    @Autowired
    private PluginService pluginService;
    
    @GetMapping("/list")
    public Result<List<PluginRegistry>> getAllPlugins() {
        try {
            List<PluginRegistry> plugins = pluginService.getAllPlugins();
            return Result.success(plugins);
        } catch (Exception e) {
            return Result.error("获取插件列表失败: " + e.getMessage());
        }
    }
    
    @GetMapping("/{id}")
    public Result<PluginRegistry> getPlugin(@PathVariable Long id) {
        try {
            PluginRegistry plugin = pluginService.getPlugin(id);
            return Result.success(plugin);
        } catch (Exception e) {
            return Result.error("获取插件失败: " + e.getMessage());
        }
    }
    
    @PostMapping("/register")
    public Result<PluginRegistry> registerPlugin(@RequestBody PluginRegistry plugin) {
        try {
            PluginRegistry registered = pluginService.registerPlugin(plugin);
            return Result.success(registered);
        } catch (IllegalArgumentException e) {
            return Result.error(e.getMessage());
        } catch (Exception e) {
            return Result.error("注册插件失败: " + e.getMessage());
        }
    }
    
    @PutMapping("/{id}")
    public Result<PluginRegistry> updatePlugin(@PathVariable Long id, @RequestBody PluginRegistry plugin) {
        try {
            PluginRegistry updated = pluginService.updatePlugin(id, plugin);
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error("更新插件失败: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/{id}")
    public Result<Void> deletePlugin(@PathVariable Long id) {
        try {
            pluginService.deletePlugin(id);
            return Result.success(null);
        } catch (Exception e) {
            return Result.error("删除插件失败: " + e.getMessage());
        }
    }
    
    @GetMapping("/type/{type}")
    public Result<List<PluginRegistry>> getPluginsByType(@PathVariable String type) {
        try {
            List<PluginRegistry> plugins = pluginService.getPluginsByType(type);
            return Result.success(plugins);
        } catch (Exception e) {
            return Result.error("获取插件列表失败: " + e.getMessage());
        }
    }
}
