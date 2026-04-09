package com.aimanage.config;

import com.aimanage.service.CircuitBreakerService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * 熔断器配置
 */
@Configuration
public class CircuitBreakerConfig {
    
    /**
     * 配置熔断器服务 Bean
     * 可以在这里配置全局默认参数
     */
    @Bean
    public CircuitBreakerService circuitBreakerService() {
        return new CircuitBreakerService();
    }
}