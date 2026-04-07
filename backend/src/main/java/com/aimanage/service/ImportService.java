package com.aimanage.service;

import com.aimanage.entity.ImportTask;
import com.aimanage.repository.ImportTaskRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class ImportService {

    @Autowired
    private ImportTaskRepository importTaskRepository;
    @Autowired
    private JdbcTemplate jdbcTemplate;
    @Autowired
    private ObjectMapper objectMapper;

    private static final String UPLOAD_DIR = System.getProperty("java.io.tmpdir") + "/imports/";

    /**
     * 创建导入任务
     */
    public ImportTask createTask(String taskName, String tableName) {
        ImportTask task = new ImportTask();
        task.setTaskName(taskName);
        task.setTableName(tableName);
        task.setStatus("PENDING");
        task.setCreatedAt(LocalDateTime.now());
        return importTaskRepository.save(task);
    }

    /**
     * 上传文件
     */
    public ImportTask uploadFile(Long taskId, MultipartFile file) throws IOException {
        ImportTask task = importTaskRepository.findById(taskId)
            .orElseThrow(() -> new RuntimeException("任务不存在: " + taskId));
        
        Files.createDirectories(Paths.get(UPLOAD_DIR));
        String fileName = taskId + "_" + file.getOriginalFilename();
        Path filePath = Paths.get(UPLOAD_DIR, fileName);
        file.transferTo(filePath.toFile());
        
        task.setFileName(file.getOriginalFilename());
        task.setFilePath(filePath.toString());
        task.setUpdatedAt(LocalDateTime.now());
        return importTaskRepository.save(task);
    }

    /**
     * 预览文件（前10行 + 列名）
     */
    public ImportPreviewResult previewFile(Long taskId) throws IOException {
        ImportTask task = importTaskRepository.findById(taskId)
            .orElseThrow(() -> new RuntimeException("任务不存在: " + taskId));
        
        List<String> headers = new ArrayList<>();
        List<List<String>> rows = new ArrayList<>();
        
        Path filePath = Paths.get(task.getFilePath());
        String fileName = filePath.getFileName().toString().toLowerCase();
        
        if (fileName.endsWith(".csv")) {
            parseCSV(filePath, headers, rows, 10);
        } else if (fileName.endsWith(".xlsx") || fileName.endsWith(".xls")) {
            parseExcel(filePath, headers, rows, 10);
        }
        
        ImportPreviewResult result = new ImportPreviewResult();
        result.setHeaders(headers);
        result.setRows(rows);
        return result;
    }

    /**
     * AI 推荐列映射
     */
    public Map<String, String> recommendMapping(Long taskId) throws Exception {
        ImportTask task = importTaskRepository.findById(taskId)
            .orElseThrow(() -> new RuntimeException("任务不存在: " + taskId));
        
        ImportPreviewResult preview = previewFile(taskId);
        List<String> headers = preview.getHeaders();
        List<String> tableColumns = getTableColumns(task.getTableName());
        
        Map<String, String> mapping = new LinkedHashMap<>();
        for (String header : headers) {
            String lowerHeader = header.toLowerCase().replace(" ", "_");
            for (String col : tableColumns) {
                String lowerCol = col.toLowerCase();
                if (lowerHeader.contains(lowerCol) || lowerCol.contains(lowerHeader)) {
                    mapping.put(header, col);
                    break;
                }
            }
            if (!mapping.containsKey(header)) {
                mapping.put(header, null);
            }
        }
        return mapping;
    }

    /**
     * 执行导入
     */
    @Async
    public void executeImport(Long taskId, String mappingConfigJson) {
        ImportTask task = importTaskRepository.findById(taskId).orElse(null);
        if (task == null) return;
        
        try {
            task.setStatus("PROCESSING");
            importTaskRepository.save(task);
            
            @SuppressWarnings("unchecked")
            Map<String, String> mapping = objectMapper.readValue(mappingConfigJson, Map.class);
            
            Path filePath = Paths.get(task.getFilePath());
            List<String> headers = new ArrayList<>();
            List<List<String>> allRows = new ArrayList<>();
            
            String fileName = filePath.getFileName().toString().toLowerCase();
            if (fileName.endsWith(".csv")) {
                parseCSV(filePath, headers, allRows, Integer.MAX_VALUE);
            } else {
                parseExcel(filePath, headers, allRows, Integer.MAX_VALUE);
            }
            
            task.setTotalRows(allRows.size());
            
            List<String> targetColumns = new ArrayList<>(mapping.values());
            targetColumns.removeAll(Collections.singleton(null));
            
            int imported = 0;
            for (List<String> row : allRows) {
                try {
                    List<Object> values = new ArrayList<>();
                    for (String header : headers) {
                        String col = mapping.get(header);
                        if (col != null) {
                            int idx = headers.indexOf(header);
                            values.add(row.size() > idx ? row.get(idx) : null);
                        }
                    }
                    
                    StringBuilder sql = new StringBuilder("INSERT INTO ");
                    sql.append(task.getTableName()).append(" (");
                    sql.append(String.join(", ", targetColumns));
                    sql.append(") VALUES (");
                    sql.append(String.join(", ", Collections.nCopies(targetColumns.size(), "?")));
                    sql.append(")");
                    
                    jdbcTemplate.update(sql.toString(), values.toArray());
                    imported++;
                    task.setImportedRows(imported);
                    if (imported % 100 == 0) {
                        importTaskRepository.save(task);
                    }
                } catch (Exception e) {
                    // 单行错误，继续下一行
                }
            }
            
            task.setStatus("COMPLETED");
            importTaskRepository.save(task);
            
        } catch (Exception e) {
            task.setStatus("FAILED");
            task.setErrorMessage(e.getMessage());
            importTaskRepository.save(task);
        }
    }

    private List<String> getTableColumns(String tableName) {
        List<String> columns = new ArrayList<>();
        try {
            jdbcTemplate.query("SELECT * FROM " + tableName + " WHERE 1=0", 
                rs -> {
                    int count = rs.getMetaData().getColumnCount();
                    for (int i = 1; i <= count; i++) {
                        columns.add(rs.getMetaData().getColumnName(i));
                    }
                });
        } catch (Exception e) {
            // ignore
        }
        return columns;
    }

    private void parseCSV(Path path, List<String> headers, List<List<String>> rows, int limit) throws IOException {
        try (BufferedReader reader = Files.newBufferedReader(path)) {
            String line = reader.readLine();
            if (line != null) {
                headers.addAll(Arrays.asList(line.split(",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)")));
            }
            int count = 0;
            while ((line = reader.readLine()) != null && count < limit) {
                List<String> values = new ArrayList<>();
                for (String cell : line.split(",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)")) {
                    values.add(cell.replaceAll("^\"|\"$", "").trim());
                }
                rows.add(values);
                count++;
            }
        }
    }

    private void parseExcel(Path path, List<String> headers, List<List<String>> rows, int limit) throws IOException {
        try (InputStream is = Files.newInputStream(path);
             Workbook wb = new XSSFWorkbook(is)) {
            Sheet sheet = wb.getSheetAt(0);
            Row headerRow = sheet.getRow(0);
            if (headerRow != null) {
                for (int i = 0; i < headerRow.getLastCellNum(); i++) {
                    Cell cell = headerRow.getCell(i);
                    headers.add(cell != null ? cell.toString() : "");
                }
            }
            int count = 0;
            for (Row row : sheet) {
                if (row.getRowNum() == 0) continue;
                if (count >= limit) break;
                List<String> values = new ArrayList<>();
                for (int i = 0; i < headers.size(); i++) {
                    Cell cell = row.getCell(i);
                    values.add(cell != null ? cell.toString() : "");
                }
                rows.add(values);
                count++;
            }
        }
    }

    public static class ImportPreviewResult {
        private List<String> headers;
        private List<List<String>> rows;
        public List<String> getHeaders() { return headers; }
        public void setHeaders(List<String> headers) { this.headers = headers; }
        public List<List<String>> getRows() { return rows; }
        public void setRows(List<List<String>> rows) { this.rows = rows; }
    }
}
