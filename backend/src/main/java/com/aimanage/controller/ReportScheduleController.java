package com.aimanage.controller;

import com.aimanage.entity.ReportSchedule;
import com.aimanage.service.ReportScheduleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/report-schedule")
public class ReportScheduleController {

    @Autowired
    private ReportScheduleService reportScheduleService;

    @GetMapping("/list")
    public ResponseEntity<?> list() {
        try {
            List<ReportSchedule> schedules = reportScheduleService.list();
            return ResponseEntity.ok(Map.of("success", true, "data", schedules));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<?> create(@RequestBody ReportSchedule schedule) {
        try {
            ReportSchedule created = reportScheduleService.create(schedule);
            return ResponseEntity.ok(Map.of("success", true, "data", created));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody ReportSchedule schedule) {
        try {
            ReportSchedule updated = reportScheduleService.update(id, schedule);
            if (updated != null) {
                return ResponseEntity.ok(Map.of("success", true, "data", updated));
            }
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Schedule not found"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try {
            boolean deleted = reportScheduleService.delete(id);
            return ResponseEntity.ok(Map.of("success", deleted));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/{id}/toggle")
    public ResponseEntity<?> toggle(@PathVariable Long id) {
        try {
            ReportSchedule toggled = reportScheduleService.toggle(id);
            if (toggled != null) {
                return ResponseEntity.ok(Map.of("success", true, "data", toggled));
            }
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Schedule not found"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/{id}/trigger")
    public ResponseEntity<?> trigger(@PathVariable Long id) {
        try {
            String reportContent = reportScheduleService.generateReport(id);
            // Send notification
            reportScheduleService.sendNotification(id, reportContent);
            return ResponseEntity.ok(Map.of("success", true, "data", Map.of("report", reportContent)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }
}
