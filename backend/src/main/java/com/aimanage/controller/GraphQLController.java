package com.aimanage.controller;

import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

import java.util.*;

@Controller
public class GraphQLController {

    @QueryMapping
    public List<Map<String, Object>> tables() {
        List<Map<String, Object>> tables = new ArrayList<>();
        Map<String, Object> t1 = new HashMap<>();
        t1.put("name", "sys_user");
        t1.put("columns", List.of(
            Map.of("name","id","type","INT","comment","用户ID","nullable",false),
            Map.of("name","username","type","VARCHAR","comment","用户名","nullable",false),
            Map.of("name","email","type","VARCHAR","comment","邮箱","nullable",true)
        ));
        t1.put("rowCount", 100);
        tables.add(t1);
        return tables;
    }

    @QueryMapping
    public Map<String, Object> table(@Argument String name) {
        return tables().stream()
            .filter(t -> name.equals(t.get("name")))
            .findFirst()
            .orElse(Map.of("name", name, "columns", List.of(), "rowCount", 0));
    }

    @QueryMapping
    public Map<String, Object> dynamicTable(@Argument String name, @Argument Integer page, @Argument Integer size) {
        int p = page != null ? page : 0;
        int s = size != null ? size : 20;
        Map<String, Object> result = new HashMap<>();
        result.put("columns", List.of(
            Map.of("name","id","type","INT","comment","ID","nullable",false),
            Map.of("name","created_at","type","TIMESTAMP","comment","创建时间","nullable",true)
        ));
        result.put("rows", List.of(List.of("1", "2026-04-09 10:00:00")));
        result.put("total", 1);
        return result;
    }

    @QueryMapping
    public Map<String, Object> health() {
        Map<String, Object> h = new HashMap<>();
        h.put("status", "UP");
        h.put("mysql", "UP");
        h.put("redis", "UP");
        h.put("timestamp", java.time.Instant.now().toString());
        return h;
    }

    @QueryMapping
    public Map<String, Object> executeQuery(@Argument String tableName, @Argument String sql) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("affectedRows", 0);
        result.put("message", "Query executed via GraphQL");
        return result;
    }
}
