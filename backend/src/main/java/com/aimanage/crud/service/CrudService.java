package com.aimanage.crud.service;

import com.aimanage.crud.dto.*;
import com.aimanage.crud.util.SqlBuilder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;
import java.util.Map;

@Service
public class CrudService {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private SqlBuilder sqlBuilder;

    /**
     * 通用查询
     */
    public CrudQueryResponse query(CrudQueryRequest request) {
        // 1. 构建 SELECT 语句
        String baseSql = sqlBuilder.buildSelect(request.getTableName(), request.getColumns());
        
        // 2. 构建 WHERE 条件
        Map<String, Object> whereResult = sqlBuilder.buildWhere(request.getConditions());
        String whereSql = (String) whereResult.get("sql");
        @SuppressWarnings("unchecked")
        List<Object> whereParams = (List<Object>) whereResult.get("params");
        
        // 3. 执行 COUNT 查询
        String countSql = "SELECT COUNT(*) FROM " + request.getTableName() + whereSql;
        Long total = jdbcTemplate.queryForObject(countSql, whereParams.toArray(), Long.class);
        
        // 4. 执行分页查询
        String orderBySql = sqlBuilder.buildOrderBy(request.getOrders());
        String limitSql = sqlBuilder.buildLimit(request.getPage(), request.getPageSize());
        String querySql = baseSql + whereSql + orderBySql + limitSql;
        
        List<Map<String, Object>> records = jdbcTemplate.queryForList(querySql, whereParams.toArray());
        
        // 5. 返回结果
        CrudQueryResponse response = new CrudQueryResponse();
        response.setRecords(records);
        response.setTotal(total);
        response.setPage(request.getPage());
        response.setPageSize(request.getPageSize());
        
        return response;
    }

    /**
     * 通用新增
     */
    public Long create(CrudCreateRequest request) {
        Map<String, Object> insertResult = sqlBuilder.buildInsert(request.getTableName(), request.getData());
        String sql = (String) insertResult.get("sql");
        @SuppressWarnings("unchecked")
        List<Object> params = (List<Object>) insertResult.get("params");
        
        KeyHolder keyHolder = new GeneratedKeyHolder();
        
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            for (int i = 0; i < params.size(); i++) {
                ps.setObject(i + 1, params.get(i));
            }
            return ps;
        }, keyHolder);
        
        Number key = keyHolder.getKey();
        return key != null ? key.longValue() : null;
    }

    /**
     * 通用更新
     */
    public Boolean update(CrudUpdateRequest request) {
        Map<String, Object> whereResult = sqlBuilder.buildWhere(request.getConditions());
        String whereSql = (String) whereResult.get("sql");
        @SuppressWarnings("unchecked")
        List<Object> whereParams = (List<Object>) whereResult.get("params");
        
        Map<String, Object> updateResult = sqlBuilder.buildUpdate(
            request.getTableName(), 
            request.getData(), 
            whereSql, 
            whereParams
        );
        String sql = (String) updateResult.get("sql");
        @SuppressWarnings("unchecked")
        List<Object> params = (List<Object>) updateResult.get("params");
        
        int rows = jdbcTemplate.update(sql, params.toArray());
        return rows > 0;
    }

    /**
     * 通用删除
     */
    public Boolean delete(CrudDeleteRequest request) {
        Map<String, Object> whereResult = sqlBuilder.buildWhere(request.getConditions());
        String whereSql = (String) whereResult.get("sql");
        @SuppressWarnings("unchecked")
        List<Object> whereParams = (List<Object>) whereResult.get("params");
        
        Map<String, Object> deleteResult = sqlBuilder.buildDelete(
            request.getTableName(), 
            whereSql, 
            whereParams
        );
        String sql = (String) deleteResult.get("sql");
        @SuppressWarnings("unchecked")
        List<Object> params = (List<Object>) deleteResult.get("params");
        
        int rows = jdbcTemplate.update(sql, params.toArray());
        return rows > 0;
    }
}
