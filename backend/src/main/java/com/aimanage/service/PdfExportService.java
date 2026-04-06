package com.aimanage.service;

import com.lowagie.text.Chunk;
import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * PDF导出服务
 * 使用 OpenPDF (com.github.librepdf:openpdf) 生成PDF报表
 */
@Service
public class PdfExportService {

    private static final Logger log = LoggerFactory.getLogger(PdfExportService.class);

    private final JdbcTemplate jdbcTemplate;

    // 表格表头背景色
    private static final Color HEADER_BG_COLOR = new Color(66, 133, 244);
    // 表格表头文字色
    private static final Color HEADER_TEXT_COLOR = Color.WHITE;
    // 斑马纹颜色
    private static final Color ZEBRA_COLOR = new Color(245, 245, 245);
    // 边框颜色
    private static final Color BORDER_COLOR = new Color(220, 220, 220);

    public PdfExportService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * 生成PDF文件
     * @param tableName 表名
     * @param columns 列映射 (前端字段名 -> 中文标题)
     * @param data 数据列表
     * @return PDF文件的字节数组
     */
    public byte[] exportToPdf(String tableName, Map<String, String> columns, List<Map<String, Object>> data) {
        log.info("开始生成PDF: table={}, rows={}", tableName, data.size());
        
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4.rotate()); // 横版
            PdfWriter writer = PdfWriter.getInstance(document, baos);
            
            document.open();
            
            // 添加标题
            addTitle(document, tableName);
            
            // 添加元信息
            addMetaInfo(document);
            
            // 添加表格
            if (data != null && !data.isEmpty() && columns != null && !columns.isEmpty()) {
                addTable(document, columns, data);
            } else {
                addEmptyMessage(document);
            }
            
            // 添加页脚
            addFooter(document);
            
            document.close();
            
            log.info("PDF生成成功: size={} bytes", baos.size());
            return baos.toByteArray();
            
        } catch (Exception e) {
            log.error("PDF生成失败: {}", e.getMessage(), e);
            throw new RuntimeException("PDF生成失败: " + e.getMessage(), e);
        }
    }

    /**
     * 生成PDF并保存到文件
     * @param tableName 表名
     * @param columns 列映射
     * @param data 数据列表
     * @param outputPath 输出文件路径
     * @return 输出文件的绝对路径
     */
    public String exportToPdfFile(String tableName, Map<String, String> columns, 
                                   List<Map<String, Object>> data, String outputPath) {
        try {
            byte[] pdfBytes = exportToPdf(tableName, columns, data);
            Path path = Path.of(outputPath);
            Files.createDirectories(path.getParent());
            Files.write(path, pdfBytes);
            log.info("PDF已保存到: {}", path.toAbsolutePath());
            return path.toAbsolutePath().toString();
        } catch (Exception e) {
            log.error("保存PDF文件失败: {}", e.getMessage(), e);
            throw new RuntimeException("保存PDF文件失败: " + e.getMessage(), e);
        }
    }

    /**
     * 直接导出到OutputStream
     */
    public void exportToPdfStream(String tableName, Map<String, String> columns,
                                  List<Map<String, Object>> data, OutputStream outputStream) {
        try {
            byte[] pdfBytes = exportToPdf(tableName, columns, data);
            outputStream.write(pdfBytes);
            outputStream.flush();
        } catch (Exception e) {
            log.error("导出PDF到流失败: {}", e.getMessage(), e);
            throw new RuntimeException("导出PDF失败: " + e.getMessage(), e);
        }
    }

    /**
     * 从数据库表导出数据到PDF
     * @param tableName 表名
     * @param columns 要导出的列 (字段名 -> 中文标题)
     * @param conditions 查询条件 (可选)
     * @return PDF字节数组
     */
    public byte[] exportTableToPdf(String tableName, Map<String, String> columns,
                                     Map<String, Object> conditions) {
        // 查询数据
        StringBuilder sql = new StringBuilder("SELECT * FROM ").append(tableName);
        List<Object> params = new ArrayList<>();
        
        if (conditions != null && !conditions.isEmpty()) {
            sql.append(" WHERE ");
            int idx = 0;
            for (Map.Entry<String, Object> entry : conditions.entrySet()) {
                if (idx > 0) sql.append(" AND ");
                sql.append(entry.getKey()).append(" = ?");
                params.add(entry.getValue());
                idx++;
            }
        }
        
        List<Map<String, Object>> data = jdbcTemplate.queryForList(sql.toString(), params.toArray());
        return exportToPdf(tableName, columns, data);
    }

    /**
     * 添加标题
     */
    private void addTitle(Document document, String tableName) throws DocumentException {
        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, Color.DARK_GRAY);
        Paragraph title = new Paragraph(tableName + " 数据报表", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        title.setSpacingAfter(10);
        document.add(title);
    }

    /**
     * 添加元信息（生成时间、数据量等）
     */
    private void addMetaInfo(Document document) throws DocumentException {
        Font metaFont = FontFactory.getFont(FontFactory.HELVETICA, 9, Color.GRAY);
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
        String now = LocalDateTime.now().format(formatter);
        
        Paragraph meta = new Paragraph();
        meta.setFont(metaFont);
        meta.add(new Chunk("生成时间: ", metaFont));
        meta.add(new Chunk(now + "  ", metaFont));
        meta.setSpacingAfter(15);
        document.add(meta);
    }

    /**
     * 添加数据表格
     */
    private void addTable(Document document, Map<String, String> columns, List<Map<String, Object>> data)
            throws DocumentException {
        int columnCount = columns.size();
        PdfPTable table = new PdfPTable(columnCount);
        
        // 设置列宽
        float[] columnWidths = new float[columnCount];
        Arrays.fill(columnWidths, 1.0f);
        table.setWidths(columnWidths);
        table.setWidthPercentage(100);
        
        // 表头
        Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, HEADER_TEXT_COLOR);
        for (String title : columns.values()) {
            PdfPCell headerCell = createHeaderCell(title, headerFont);
            table.addCell(headerCell);
        }
        
        // 数据行
        Font cellFont = FontFactory.getFont(FontFactory.HELVETICA, 9, Color.DARK_GRAY);
        int rowIndex = 0;
        for (Map<String, Object> row : data) {
            Color bgColor = (rowIndex % 2 == 0) ? Color.WHITE : ZEBRA_COLOR;
            int colIndex = 0;
            for (String field : columns.keySet()) {
                Object value = row.get(field);
                String cellText = value != null ? value.toString() : "";
                PdfPCell cell = createDataCell(cellText, cellFont, bgColor);
                table.addCell(cell);
                colIndex++;
            }
            rowIndex++;
        }
        
        // 表格边框
        table.setSpacingBefore(5);
        table.setSpacingAfter(10);
        document.add(table);
        
        // 添加数据统计
        Font statFont = FontFactory.getFont(FontFactory.HELVETICA, 9, Color.GRAY);
        Paragraph stat = new Paragraph("共 " + data.size() + " 条记录", statFont);
        stat.setAlignment(Element.ALIGN_RIGHT);
        document.add(stat);
    }

    /**
     * 创建表头单元格
     */
    private PdfPCell createHeaderCell(String text, Font font) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBackgroundColor(HEADER_BG_COLOR);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setPaddingTop(8);
        cell.setPaddingBottom(8);
        cell.setBorderColor(BORDER_COLOR);
        return cell;
    }

    /**
     * 创建数据单元格
     */
    private PdfPCell createDataCell(String text, Font font, Color bgColor) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBackgroundColor(bgColor);
        cell.setHorizontalAlignment(Element.ALIGN_LEFT);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setPaddingTop(5);
        cell.setPaddingBottom(5);
        cell.setPaddingLeft(5);
        cell.setBorderColor(BORDER_COLOR);
        // 单元格文本过长时换行
        cell.setNoWrap(false);
        return cell;
    }

    /**
     * 添加空数据提示
     */
    private void addEmptyMessage(Document document) throws DocumentException {
        Font msgFont = FontFactory.getFont(FontFactory.HELVETICA, 12, Color.GRAY);
        Paragraph msg = new Paragraph("没有可导出的数据", msgFont);
        msg.setAlignment(Element.ALIGN_CENTER);
        msg.setSpacingBefore(50);
        document.add(msg);
    }

    /**
     * 添加页脚
     */
    private void addFooter(Document document) throws DocumentException {
        Font footerFont = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.GRAY);
        Paragraph footer = new Paragraph("Powered by AI Manage Platform", footerFont);
        footer.setAlignment(Element.ALIGN_CENTER);
        footer.setSpacingBefore(10);
        document.add(footer);
    }
}
