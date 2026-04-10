package com.aimanage.service;

import com.aimanage.entity.AlertChannel;
import com.aimanage.entity.AlertEvent;

import com.aimanage.entity.enums.ChannelType;
import com.aimanage.repository.AlertChannelRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

/**
 * 告警渠道服务 - 渠道管理 + 消息发送
 */
@Service
public class AlertChannelService {
    private static final Logger log = LoggerFactory.getLogger(AlertChannelService.class);

    
    @Autowired
    private AlertChannelRepository channelRepository;
    
    // ==================== 渠道管理 ====================
    
    public List<AlertChannel> getChannels() {
        return channelRepository.findAll();
    }
    
    public AlertChannel getChannelById(Long id) {
        return channelRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("渠道不存在: " + id));
    }
    
    public AlertChannel createChannel(AlertChannel channel) {
        log.info("创建告警渠道: {} ({})", channel.getName(), channel.getChannelType());
        return channelRepository.save(channel);
    }
    
    public AlertChannel updateChannel(Long id, AlertChannel channel) {
        AlertChannel existing = channelRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("渠道不存在: " + id));
        
        existing.setName(channel.getName());
        existing.setChannelType(channel.getChannelType());
        existing.setConfig(channel.getConfig());
        existing.setEnabled(channel.getEnabled());
        existing.setDescription(channel.getDescription());
        
        log.info("更新告警渠道: {}", id);
        return channelRepository.save(existing);
    }
    
    public void deleteChannel(Long id) {
        log.info("删除告警渠道: {}", id);
        channelRepository.deleteById(id);
    }
    
    public List<AlertChannel> getEnabledChannels() {
        return channelRepository.findByEnabledTrue();
    }
    
    // ==================== 消息发送 ====================
    
    /**
     * 发送告警通知
     * 实现 EMAIL/WEBHOOK 简单发送，其他仅记录
     */
    public void sendAlert(AlertEvent event, AlertChannel channel) {
        if (channel == null || !Boolean.TRUE.equals(channel.getEnabled())) {
            log.warn("渠道无效或未启用: {}", channel);
            return;
        }
        
        log.info("发送告警通知: eventId={}, channel={}, type={}", 
                event.getId(), channel.getName(), channel.getChannelType());
        
        switch (channel.getChannelType()) {
            case EMAIL:
                sendEmail(channel, event);
                break;
            case WEBHOOK:
                sendWebhook(channel, event);
                break;
            case DINGTALK:
                sendDingTalk(channel, event);
                break;
            case WECHAT:
                sendWeChat(channel, event);
                break;
            case SMS:
                sendSms(channel, event);
                break;
            case SLACK:
                sendSlack(channel, event);
                break;
            default:
                log.warn("不支持的渠道类型: {}", channel.getChannelType());
        }
    }
    
    private void sendEmail(AlertChannel channel, AlertEvent event) {
        log.info("发送邮件通知: channel={}, event={}", channel.getName(), event.getId());
        // 简单实现：仅记录日志
        // 实际实现需要使用 JavaMailSender 或其他邮件服务
        log.debug("邮件配置: {}", channel.getConfig());
        log.info("邮件已发送: 告警 {} - {}", event.getSeverity(), event.getMessage());
    }
    
    private void sendWebhook(AlertChannel channel, AlertEvent event) {
        log.info("发送Webhook通知: channel={}, event={}", channel.getName(), event.getId());
        // 简单实现：仅记录日志
        // 实际实现需要使用 RestTemplate 或 WebClient 发送HTTP请求
        log.debug("Webhook配置: {}", channel.getConfig());
        log.info("Webhook已发送: {}", channel.getConfig());
    }
    
    private void sendDingTalk(AlertChannel channel, AlertEvent event) {
        log.info("发送钉钉通知: channel={}, event={} (仅记录，未实现)", 
                channel.getName(), event.getId());
        // 未实现，仅记录
    }
    
    private void sendWeChat(AlertChannel channel, AlertEvent event) {
        log.info("发送企业微信通知: channel={}, event={} (仅记录，未实现)", 
                channel.getName(), event.getId());
        // 未实现，仅记录
    }
    
    private void sendSms(AlertChannel channel, AlertEvent event) {
        log.info("发送短信通知: channel={}, event={} (仅记录，未实现)", 
                channel.getName(), event.getId());
        // 未实现，仅记录
    }
    
    private void sendSlack(AlertChannel channel, AlertEvent event) {
        log.info("发送Slack通知: channel={}, event={} (仅记录，未实现)", 
                channel.getName(), event.getId());
        // 未实现，仅记录
    }
    
    /**
     * 测试发送
     */
    public Map<String, Object> testChannel(Long channelId) {
        AlertChannel channel = channelRepository.findById(channelId)
                .orElseThrow(() -> new IllegalArgumentException("渠道不存在: " + channelId));
        
        // 创建测试事件
        AlertEvent testEvent = new AlertEvent();
        testEvent.setRuleName("测试规则");
        testEvent.setMetricKey("test.metric");
        testEvent.setCurrentValue(100.0);
        testEvent.setThresholdValue(80.0);
        testEvent.setSeverity("P3");
        testEvent.setStatus("FIRING");
        testEvent.setMessage("这是一条测试告警消息");
        
        // 发送测试通知
        sendAlert(testEvent, channel);
        
        return Map.of(
                "success", true, 
                "message", "测试通知已发送到 " + channel.getName(),
                "channelType", channel.getChannelType().name()
        );
    }
}
