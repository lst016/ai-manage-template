package com.aimanage.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Service
public class CacheService {

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    private static final String QUERY_CACHE_PREFIX = "query:";
    private static final String AI_CACHE_PREFIX = "ai:";
    private static final long DEFAULT_TTL = 30; // 30分钟

    public void set(String key, Object value) {
        set(key, value, DEFAULT_TTL);
    }

    public void set(String key, Object value, long ttl) {
        redisTemplate.opsForValue().set(key, value, ttl, TimeUnit.MINUTES);
    }

    public Object get(String key) {
        return redisTemplate.opsForValue().get(key);
    }

    public void delete(String key) {
        redisTemplate.delete(key);
    }

    public void deleteByPattern(String pattern) {
        redisTemplate.delete(redisTemplate.keys(pattern));
    }

    // AI 对话缓存（减少重复调用）
    public String getAiResponse(String cacheKey) {
        Object result = redisTemplate.opsForValue().get(AI_CACHE_PREFIX + cacheKey);
        return result != null ? result.toString() : null;
    }

    public void setAiResponse(String cacheKey, String response) {
        redisTemplate.opsForValue().set(AI_CACHE_PREFIX + cacheKey, response, 60, TimeUnit.MINUTES);
    }
}
