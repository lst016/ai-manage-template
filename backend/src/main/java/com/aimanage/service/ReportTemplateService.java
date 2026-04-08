package com.aimanage.service;

import com.aimanage.entity.ReportTemplate;
import com.aimanage.repository.ReportTemplateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ReportTemplateService {

    @Autowired
    private ReportTemplateRepository templateRepository;

    public List<ReportTemplate> list() {
        return templateRepository.findByDeletedFalse();
    }

    public Optional<ReportTemplate> getById(Long id) {
        return templateRepository.findByIdAndDeletedFalse(id);
    }

    @Transactional
    public ReportTemplate create(ReportTemplate template) {
        template.setCreatedAt(LocalDateTime.now());
        template.setUpdatedAt(LocalDateTime.now());
        template.setDeleted(0);
        if (template.getType() == null) {
            template.setType("CUSTOM");
        }
        return templateRepository.save(template);
    }

    @Transactional
    public ReportTemplate update(ReportTemplate template) {
        Optional<ReportTemplate> existing = templateRepository.findByIdAndDeletedFalse(template.getId());
        if (existing.isPresent()) {
            ReportTemplate t = existing.get();
            t.setName(template.getName());
            t.setType(template.getType());
            t.setContent(template.getContent());
            t.setConfig(template.getConfig());
            t.setUpdatedAt(LocalDateTime.now());
            return templateRepository.save(t);
        }
        return null;
    }

    @Transactional
    public void delete(Long id) {
        Optional<ReportTemplate> existing = templateRepository.findByIdAndDeletedFalse(id);
        if (existing.isPresent()) {
            ReportTemplate t = existing.get();
            t.setDeleted(1);
            t.setUpdatedAt(LocalDateTime.now());
            templateRepository.save(t);
        }
    }

    public Map<String, Object> preview(Long id) {
        Map<String, Object> result = new HashMap<>();
        Optional<ReportTemplate> template = templateRepository.findByIdAndDeletedFalse(id);
        if (template.isPresent()) {
            result.put("success", true);
            result.put("template", template.get());
            result.put("html", generatePreviewHtml(template.get()));
        } else {
            result.put("success", false);
            result.put("message", "Template not found");
        }
        return result;
    }

    private String generatePreviewHtml(ReportTemplate template) {
        StringBuilder html = new StringBuilder();
        html.append("<html><head><title>").append(template.getName()).append("</title>");
        html.append("<style>body { font-family: Arial, sans-serif; padding: 20px; } ");
        html.append("h1 { color: #333; } .content { margin-top: 20px; }</style></head><body>");
        html.append("<h1>").append(template.getName()).append("</h1>");
        html.append("<div class='content'>").append(template.getContent() != null ? template.getContent() : "").append("</div>");
        html.append("</body></html>");
        return html.toString();
    }
}
