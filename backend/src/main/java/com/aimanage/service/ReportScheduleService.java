package com.aimanage.service;

import com.aimanage.entity.ReportSchedule;
import com.aimanage.entity.SysNotification;
import com.aimanage.repository.ReportScheduleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ReportScheduleService {

    @Autowired
    private ReportScheduleRepository reportScheduleRepository;

    @Autowired
    private ReportService reportService;

    @Autowired
    private NotificationService notificationService;

    // CRUD operations
    public List<ReportSchedule> list() {
        return reportScheduleRepository.findAll();
    }

    public ReportSchedule create(ReportSchedule schedule) {
        schedule.setCreatedAt(LocalDateTime.now());
        schedule.setUpdatedAt(LocalDateTime.now());
        if (schedule.getEnabled() == null) {
            schedule.setEnabled(true);
        }
        if (schedule.getNotificationChannel() == null) {
            schedule.setNotificationChannel("SYSTEM");
        }
        return reportScheduleRepository.save(schedule);
    }

    public ReportSchedule update(Long id, ReportSchedule updates) {
        Optional<ReportSchedule> existing = reportScheduleRepository.findById(id);
        if (existing.isPresent()) {
            ReportSchedule schedule = existing.get();
            if (updates.getScheduleName() != null) {
                schedule.setScheduleName(updates.getScheduleName());
            }
            if (updates.getTableName() != null) {
                schedule.setTableName(updates.getTableName());
            }
            if (updates.getCronExpr() != null) {
                schedule.setCronExpr(updates.getCronExpr());
            }
            if (updates.getEnabled() != null) {
                schedule.setEnabled(updates.getEnabled());
            }
            if (updates.getNotificationChannel() != null) {
                schedule.setNotificationChannel(updates.getNotificationChannel());
            }
            schedule.setUpdatedAt(LocalDateTime.now());
            return reportScheduleRepository.save(schedule);
        }
        return null;
    }

    public boolean delete(Long id) {
        if (reportScheduleRepository.existsById(id)) {
            reportScheduleRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public ReportSchedule toggle(Long id) {
        Optional<ReportSchedule> existing = reportScheduleRepository.findById(id);
        if (existing.isPresent()) {
            ReportSchedule schedule = existing.get();
            schedule.setEnabled(!schedule.getEnabled());
            schedule.setUpdatedAt(LocalDateTime.now());
            return reportScheduleRepository.save(schedule);
        }
        return null;
    }

    public List<ReportSchedule> listEnabled() {
        return reportScheduleRepository.findByEnabledTrue();
    }

    /**
     * Generate report for a schedule
     */
    public String generateReport(Long scheduleId) {
        Optional<ReportSchedule> opt = reportScheduleRepository.findById(scheduleId);
        if (opt.isEmpty()) {
            throw new RuntimeException("Schedule not found: " + scheduleId);
        }
        ReportSchedule schedule = opt.get();
        ReportService.ReportResult result = reportService.generateReport(
            schedule.getTableName(),
            null, // no filters
            null  // no time range
        );
        return result.getMarkdown();
    }

    /**
     * Send notification for a schedule
     */
    public SysNotification sendNotification(Long scheduleId, String content) {
        Optional<ReportSchedule> opt = reportScheduleRepository.findById(scheduleId);
        if (opt.isEmpty()) {
            throw new RuntimeException("Schedule not found: " + scheduleId);
        }
        ReportSchedule schedule = opt.get();
        String title = "📊 报告生成完成: " + schedule.getScheduleName();
        return notificationService.createNotification(
            schedule.getCreatedBy() != null ? schedule.getCreatedBy() : 0L,
            title,
            content,
            schedule.getNotificationChannel()
        );
    }
}
