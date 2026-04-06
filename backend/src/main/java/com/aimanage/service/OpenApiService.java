package com.aimanage.service;

import com.aimanage.entity.ApiKey;
import com.aimanage.repository.ApiKeyRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class OpenApiService {
    
    @Autowired
    private ApiKeyRepository apiKeyRepository;
    
    @Autowired
    private EntityManager entityManager;
    
    // 本地限流桶（生产环境建议用 Redis）
    private final Map<Long, RateLimitBucket> rateLimitBuckets = new ConcurrentHashMap<>();
    
    /**
     * 验证 API Key
     */
    public ApiKey validateApiKey(String key, String secret) {
        if (key == null || secret == null) {
            throw new ApiException(401, "API Key or Secret is missing");
        }
        
        ApiKey apiKey = apiKeyRepository.findByApiKey(key)
                .orElseThrow(() -> new ApiException(401, "Invalid API Key"));
        
        // 验证 Secret
        if (!apiKey.getApiSecret().equals(secret)) {
            throw new ApiException(401, "Invalid API Secret");
        }
        
        // 验证是否启用
        if (apiKey.getIsEnabled() == null || apiKey.getIsEnabled() != 1) {
            throw new ApiException(401, "API Key is disabled");
        }
        
        // 验证过期时间
        if (apiKey.getExpiresAt() != null && apiKey.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ApiException(401, "API Key has expired");
        }
        
        return apiKey;
    }
    
    /**
     * 检查限流（简单的令牌桶实现）
     */
    public void checkRateLimit(ApiKey apiKey) {
        Integer rateLimit = apiKey.getRateLimit();
        if (rateLimit == null || rateLimit <= 0) {
            rateLimit = 100; // 默认每分钟100次
        }
        
        final int finalRateLimit = rateLimit;
        final long currentTime = System.currentTimeMillis();
        
        RateLimitBucket bucket = rateLimitBuckets.computeIfAbsent(apiKey.getId(), id -> {
            return new RateLimitBucket(finalRateLimit, currentTime);
        });
        
        bucket.refillIfNeeded(finalRateLimit, currentTime);
        
        if (!bucket.tryConsume()) {
            throw new ApiException(429, "Rate limit exceeded, please try again later");
        }
    }
    
    /**
     * 简单的令牌桶实现
     */
    private static class RateLimitBucket {
        private final int capacity;
        private final AtomicInteger tokens;
        private final AtomicLong lastRefillTime;
        
        public RateLimitBucket(int capacity, long currentTime) {
            this.capacity = capacity;
            this.tokens = new AtomicInteger(capacity);
            this.lastRefillTime = new AtomicLong(currentTime);
        }
        
        public void refillIfNeeded(int capacity, long currentTime) {
            long lastTime = lastRefillTime.get();
            if (currentTime - lastTime >= 60_000) { // 1分钟
                if (lastRefillTime.compareAndSet(lastTime, currentTime)) {
                    tokens.set(capacity);
                }
            }
        }
        
        public boolean tryConsume() {
            while (true) {
                int current = tokens.get();
                if (current <= 0) {
                    return false;
                }
                if (tokens.compareAndSet(current, current - 1)) {
                    return true;
                }
            }
        }
    }
    
    /**
     * 通用数据查询（分页）
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> queryData(String tableName, Map<String, Object> params) {
        int page = params.get("page") != null ? Integer.parseInt(params.get("page").toString()) : 0;
        int pageSize = params.get("pageSize") != null ? Integer.parseInt(params.get("pageSize").toString()) : 20;
        
        // 限制每页最大条数
        if (pageSize > 100) pageSize = 100;
        
        StringBuilder sql = new StringBuilder("SELECT * FROM ");
        sql.append(sanitizeTableName(tableName));
        sql.append(" WHERE 1=1");
        
        // 构建 WHERE 条件
        Map<String, Object> values = new HashMap<>();
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            String key = entry.getKey();
            if (!key.equals("page") && !key.equals("pageSize")) {
                sql.append(" AND ").append(sanitizeColumnName(key)).append(" = :").append(key);
                values.put(key, entry.getValue());
            }
        }
        
        // 查询总数
        String countSql = sql.toString().replace("SELECT *", "SELECT COUNT(*)");
        Query countQuery = entityManager.createNativeQuery(countSql);
        setParameters(countQuery, values);
        long total = ((Number) countQuery.getSingleResult()).longValue();
        
        // 分页查询
        sql.append(" ORDER BY id DESC");
        sql.append(" LIMIT ").append(pageSize);
        sql.append(" OFFSET ").append(page * pageSize);
        
        Query query = entityManager.createNativeQuery(sql.toString());
        setParameters(query, values);
        List<Object[]> results = query.getResultList();
        
        Map<String, Object> result = new HashMap<>();
        result.put("list", results);
        result.put("total", total);
        result.put("page", page);
        result.put("pageSize", pageSize);
        
        return result;
    }
    
    /**
     * 获取单条数据
     */
    @SuppressWarnings("unchecked")
    public Object getById(String tableName, Long id) {
        String sql = "SELECT * FROM " + sanitizeTableName(tableName) + " WHERE id = :id";
        Query query = entityManager.createNativeQuery(sql);
        query.setParameter("id", id);
        List<Object[]> results = query.getResultList();
        
        if (results.isEmpty()) {
            return null;
        }
        
        return results.get(0);
    }
    
    /**
     * 创建数据
     */
    public Object createData(String tableName, Map<String, Object> data) {
        StringBuilder sql = new StringBuilder("INSERT INTO ");
        sql.append(sanitizeTableName(tableName));
        sql.append(" (");
        
        StringBuilder placeholders = new StringBuilder();
        StringBuilder valuesPart = new StringBuilder();
        Map<String, Object> params = new HashMap<>();
        
        int index = 0;
        for (Map.Entry<String, Object> entry : data.entrySet()) {
            if (index > 0) {
                sql.append(", ");
                valuesPart.append(", ");
            }
            sql.append(sanitizeColumnName(entry.getKey()));
            valuesPart.append(":").append(entry.getKey());
            params.put(entry.getKey(), entry.getValue());
            index++;
        }
        
        sql.append(") VALUES (").append(valuesPart).append(")");
        
        Query query = entityManager.createNativeQuery(sql.toString());
        setParameters(query, params);
        query.executeUpdate();
        
        // 返回新插入的ID
        Query idQuery = entityManager.createNativeQuery("SELECT LAST_INSERT_ID()");
        return idQuery.getSingleResult();
    }
    
    /**
     * 更新数据
     */
    public int updateData(String tableName, Long id, Map<String, Object> data) {
        StringBuilder sql = new StringBuilder("UPDATE ");
        sql.append(sanitizeTableName(tableName));
        sql.append(" SET ");
        
        Map<String, Object> params = new HashMap<>();
        int index = 0;
        for (Map.Entry<String, Object> entry : data.entrySet()) {
            if (index > 0) sql.append(", ");
            sql.append(sanitizeColumnName(entry.getKey())).append(" = :").append(entry.getKey());
            params.put(entry.getKey(), entry.getValue());
            index++;
        }
        
        sql.append(" WHERE id = :id");
        params.put("id", id);
        
        Query query = entityManager.createNativeQuery(sql.toString());
        setParameters(query, params);
        return query.executeUpdate();
    }
    
    /**
     * 删除数据
     */
    public int deleteData(String tableName, Long id) {
        String sql = "DELETE FROM " + sanitizeTableName(tableName) + " WHERE id = :id";
        Query query = entityManager.createNativeQuery(sql);
        query.setParameter("id", id);
        return query.executeUpdate();
    }
    
    /**
     * 设置查询参数
     */
    private void setParameters(Query query, Map<String, Object> params) {
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            query.setParameter(entry.getKey(), entry.getValue());
        }
    }
    
    /**
     * 简单的表名安全校验
     */
    private String sanitizeTableName(String tableName) {
        // 只允许字母、数字、下划线
        if (!tableName.matches("^[a-zA-Z0-9_]+$")) {
            throw new ApiException(400, "Invalid table name");
        }
        return tableName;
    }
    
    /**
     * 简单的列名安全校验
     */
    private String sanitizeColumnName(String columnName) {
        if (!columnName.matches("^[a-zA-Z0-9_]+$")) {
            throw new ApiException(400, "Invalid column name");
        }
        return columnName;
    }
    
    /**
     * API 异常类
     */
    public static class ApiException extends RuntimeException {
        private final int code;
        
        public ApiException(int code, String message) {
            super(message);
            this.code = code;
        }
        
        public int getCode() { return code; }
    }
}
