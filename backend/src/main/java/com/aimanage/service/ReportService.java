package com.aimanage.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class ReportService {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    /**
     * 生成数据分析报告
     * @param tableName 表名
     * @param filters 查询条件（可选）
     * @param timeRange 时间范围（可选，格式: begin,end）
     */
    public ReportResult generateReport(String tableName, Map<String, Object> filters, String timeRange) {
        List<Map<String, Object>> data = queryTableData(tableName, filters, timeRange);
        Map<String, String> columnTypes = queryColumnTypes(tableName);
        
        // 基础统计
        Map<String, Object> stats = computeStatistics(data, columnTypes);
        
        // 趋势分析
        Map<String, Object> trends = computeTrends(data, columnTypes);
        
        // AI 建议
        List<String> suggestions = generateSuggestions(stats, trends);
        
        // 生成 Markdown 报告
        String markdown = buildMarkdownReport(tableName, data.size(), stats, trends, suggestions);
        
        return new ReportResult(markdown, stats, trends, suggestions);
    }

    private List<Map<String, Object>> queryTableData(String tableName, Map<String, Object> filters, String timeRange) {
        StringBuilder sql = new StringBuilder("SELECT * FROM ");
        sql.append(tableName);
        
        List<Object> params = new ArrayList<>();
        if (filters != null && !filters.isEmpty()) {
            sql.append(" WHERE ");
            List<String> conditions = new ArrayList<>();
            filters.forEach((k, v) -> {
                conditions.add(k + " = ?");
                params.add(v);
            });
            sql.append(String.join(" AND ", conditions));
        }
        
        sql.append(" LIMIT 1000"); // 最多1000条
        
        return jdbcTemplate.queryForList(sql.toString(), params.toArray());
    }

    private Map<String, String> queryColumnTypes(String tableName) {
        Map<String, String> types = new HashMap<>();
        try {
            DataSource ds = jdbcTemplate.getDataSource();
            if (ds == null) return types;
            Connection conn = ds.getConnection();
            try {
                DatabaseMetaData meta = conn.getMetaData();
                ResultSet rs = meta.getColumns(null, null, tableName, null);
                try {
                    while (rs.next()) {
                        String colName = rs.getString("COLUMN_NAME");
                        String typeName = rs.getString("TYPE_NAME");
                        types.put(colName, typeName);
                    }
                } finally {
                    rs.close();
                }
            } finally {
                conn.close();
            }
        } catch (SQLException e) {
            // ignore, return empty
        }
        return types;
    }

    private Map<String, Object> computeStatistics(List<Map<String, Object>> data, Map<String, String> columnTypes) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalRecords", data.size());
        stats.put("generatedAt", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        
        if (data.isEmpty()) return stats;
        
        // 计算数值字段的统计信息
        for (Map.Entry<String, String> entry : columnTypes.entrySet()) {
            String colName = entry.getKey();
            String typeName = entry.getValue().toUpperCase();
            if (typeName.contains("INT") || typeName.contains("DECIMAL") || typeName.contains("FLOAT") || typeName.contains("DOUBLE") || typeName.contains("NUMERIC") || typeName.contains("NUMBER")) {
                List<Double> values = new ArrayList<>();
                for (Map<String, Object> row : data) {
                    Object val = row.get(colName);
                    if (val != null) {
                        try {
                            values.add(((Number) val).doubleValue());
                        } catch (Exception ignored) {}
                    }
                }
                if (!values.isEmpty()) {
                    Map<String, Double> colStats = new HashMap<>();
                    colStats.put("sum", values.stream().mapToDouble(Double::doubleValue).sum());
                    colStats.put("avg", values.stream().mapToDouble(Double::doubleValue).average().orElse(0));
                    colStats.put("min", values.stream().mapToDouble(Double::doubleValue).min().orElse(0));
                    colStats.put("max", values.stream().mapToDouble(Double::doubleValue).max().orElse(0));
                    stats.put(colName, colStats);
                }
            }
        }
        
        return stats;
    }

    private Map<String, Object> computeTrends(List<Map<String, Object>> data, Map<String, String> columnTypes) {
        Map<String, Object> trends = new HashMap<>();
        if (data.size() >= 10) {
            trends.put("dataPoints", data.size());
            trends.put("trendType", "stable"); // stable/growing/declining
        }
        return trends;
    }

    private List<String> generateSuggestions(Map<String, Object> stats, Map<String, Object> trends) {
        List<String> suggestions = new ArrayList<>();
        Integer total = (Integer) stats.get("totalRecords");
        
        if (total != null && total == 0) {
            suggestions.add("当前表中没有数据，建议先添加一些数据后再进行分析。");
        } else if (total != null && total < 10) {
            suggestions.add("数据量较少（" + total + "条），统计结果可能不够准确，建议积累更多数据。");
        } else if (total != null && total > 100) {
            suggestions.add("数据量充足（" + total + "条），可以进行更深入的分析。");
        }
        
        suggestions.add("建议定期查看此报告以跟踪数据变化趋势。");
        return suggestions;
    }

    private String buildMarkdownReport(String tableName, int recordCount, Map<String, Object> stats, Map<String, Object> trends, List<String> suggestions) {
        StringBuilder md = new StringBuilder();
        md.append("# 📊 ").append(tableName).append(" 数据分析报告\n\n");
        md.append("**生成时间:** ").append(stats.get("generatedAt")).append("\n\n");
        md.append("## 📈 概览\n\n");
        md.append("- **表名:** `").append(tableName).append("`\n");
        md.append("- **记录数:** ").append(recordCount).append(" 条\n\n");
        
        md.append("## 📉 统计分析\n\n");
        stats.forEach((key, value) -> {
            if (value instanceof Map) {
                md.append("### ").append(key).append("\n");
                @SuppressWarnings("unchecked")
                Map<String, Double> colStats = (Map<String, Double>) value;
                colStats.forEach((statKey, statVal) -> {
                    md.append("- **").append(statKey).append(":** ").append(String.format("%.2f", statVal)).append("\n");
                });
                md.append("\n");
            }
        });
        
        md.append("## 🔮 趋势分析\n\n");
        md.append("- **趋势类型:** ").append(trends.getOrDefault("trendType", "未知")).append("\n");
        md.append("- **数据点数:** ").append(trends.getOrDefault("dataPoints", 0)).append("\n\n");
        
        md.append("## 💡 建议\n\n");
        suggestions.forEach(s -> md.append("- ").append(s).append("\n"));
        
        return md.toString();
    }

    // DTO
    public static class ReportResult {
        private String markdown;
        private Map<String, Object> statistics;
        private Map<String, Object> trends;
        private List<String> suggestions;

        public ReportResult(String markdown, Map<String, Object> statistics, Map<String, Object> trends, List<String> suggestions) {
            this.markdown = markdown;
            this.statistics = statistics;
            this.trends = trends;
            this.suggestions = suggestions;
        }

        public String getMarkdown() { return markdown; }
        public Map<String, Object> getStatistics() { return statistics; }
        public Map<String, Object> getTrends() { return trends; }
        public List<String> getSuggestions() { return suggestions; }
    }
}
