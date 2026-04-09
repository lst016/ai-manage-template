package com.aimanage.service;

import org.springframework.stereotype.Service;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * 限流服务
 * 支持滑动窗口限流和令牌桶限流
 */
@Service
public class RateLimitService {
    
    // 滑动窗口限流：key -> 窗口起始时间戳
    private final ConcurrentMap<String, Long> slidingWindowStart = new ConcurrentHashMap<>();
    // 滑动窗口限流：key -> 当前窗口内的请求数
    private final ConcurrentMap<String, AtomicLong> slidingWindowCount = new ConcurrentHashMap<>();
    
    // 令牌桶：key -> 令牌桶数据
    private final ConcurrentMap<String, TokenBucket> tokenBuckets = new ConcurrentHashMap<>();
    
    /**
     * 滑动窗口限流算法
     * @param key 限流key
     * @param limit 窗口内最大请求数
     * @param windowSeconds 窗口时间（秒）
     * @return 是否允许请求
     */
    public boolean isAllowed(String key, int limit, int windowSeconds) {
        long now = System.currentTimeMillis();
        long windowMs = windowSeconds * 1000L;
        
        // 获取或初始化窗口
        Long windowStart = slidingWindowStart.get(key);
        if (windowStart == null) {
            windowStart = now;
            slidingWindowStart.put(key, windowStart);
            slidingWindowCount.put(key, new AtomicLong(1));
            return true;
        }
        
        // 检查是否在窗口内
        if (now - windowStart < windowMs) {
            // 在窗口内
            AtomicLong count = slidingWindowCount.get(key);
            long currentCount = count.get();
            if (currentCount < limit) {
                count.incrementAndGet();
                return true;
            }
            return false;
        } else {
            // 窗口过期，重置窗口
            slidingWindowStart.put(key, now);
            slidingWindowCount.put(key, new AtomicLong(1));
            return true;
        }
    }
    
    /**
     * 令牌桶限流算法
     * @param key 限流key
     * @param capacity 令牌桶容量
     * @param refillRate 每秒补充令牌数
     * @param tokens 请求令牌数
     * @return 是否获取令牌成功
     */
    public boolean tryConsume(String key, int capacity, double refillRate, int tokens) {
        TokenBucket bucket = tokenBuckets.computeIfAbsent(key, k -> new TokenBucket(capacity, refillRate));
        return bucket.tryConsume(tokens);
    }
    
    /**
     * 简化版令牌桶：使用默认容量和补充速率
     * @param key 限流key
     * @param tokens 请求令牌数
     * @return 是否获取令牌成功
     */
    public boolean tryConsume(String key, int tokens) {
        return tryConsume(key, 100, 10.0, tokens);
    }
    
    /**
     * 清除限流记录（用于测试或管理）
     */
    public void clear(String key) {
        slidingWindowStart.remove(key);
        slidingWindowCount.remove(key);
        tokenBuckets.remove(key);
    }
    
    /**
     * 清除所有限流记录
     */
    public void clearAll() {
        slidingWindowStart.clear();
        slidingWindowCount.clear();
        tokenBuckets.clear();
    }
    
    /**
     * 令牌桶实现
     */
    private static class TokenBucket {
        private final int capacity;
        private final double refillRate;
        private double tokens;
        private long lastRefillTime;
        
        public TokenBucket(int capacity, double refillRate) {
            this.capacity = capacity;
            this.refillRate = refillRate;
            this.tokens = capacity;
            this.lastRefillTime = System.currentTimeMillis();
        }
        
        public synchronized boolean tryConsume(int tokensToConsume) {
            refill();
            
            if (this.tokens >= tokensToConsume) {
                this.tokens -= tokensToConsume;
                return true;
            }
            return false;
        }
        
        private void refill() {
            long now = System.currentTimeMillis();
            double elapsedSeconds = (now - lastRefillTime) / 1000.0;
            double newTokens = elapsedSeconds * refillRate;
            
            this.tokens = Math.min(capacity, this.tokens + newTokens);
            this.lastRefillTime = now;
        }
    }
}