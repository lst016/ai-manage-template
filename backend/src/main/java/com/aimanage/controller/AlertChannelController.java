package com.aimanage.controller;

import com.aimanage.entity.AlertChannel;
import com.aimanage.service.AlertChannelService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

/**
 * 告警渠道控制器
 */
@RestController
@RequestMapping("/api/alert/channel")
@CrossOrigin(origins = "*")
public class AlertChannelController {
    
    @Autowired
    private AlertChannelService alertChannelService;
    
    /**
     * 获取渠道列表
     */
    @GetMapping("/list")
    public Result<List<AlertChannel>> listChannels() {
        return Result.success(alertChannelService.getChannels());
    }
    
    /**
     * 获取单个渠道
     */
    @GetMapping("/{id}")
    public Result<AlertChannel> getChannel(@PathVariable Long id) {
        return Result.success(alertChannelService.getChannelById(id));
    }
    
    /**
     * 创建渠道
     */
    @PostMapping("/create")
    public Result<AlertChannel> createChannel(@RequestBody AlertChannel channel) {
        AlertChannel created = alertChannelService.createChannel(channel);
        return Result.success(created);
    }
    
    /**
     * 更新渠道
     */
    @PutMapping("/{id}")
    public Result<AlertChannel> updateChannel(@PathVariable Long id, @RequestBody AlertChannel channel) {
        AlertChannel updated = alertChannelService.updateChannel(id, channel);
        return Result.success(updated);
    }
    
    /**
     * 删除渠道
     */
    @DeleteMapping("/{id}")
    public Result<Void> deleteChannel(@PathVariable Long id) {
        alertChannelService.deleteChannel(id);
        return Result.success(null);
    }
    
    /**
     * 测试发送
     */
    @PostMapping("/test")
    public Result<Map<String, Object>> testChannel(@RequestBody Map<String, Long> request) {
        Long channelId = request.get("channelId");
        if (channelId == null) {
            return Result.error("channelId不能为空");
        }
        Map<String, Object> result = alertChannelService.testChannel(channelId);
        return Result.success(result);
    }
}
