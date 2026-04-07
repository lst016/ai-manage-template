package com.aimanage.controller;

import com.aimanage.entity.Dashboard;
import com.aimanage.entity.DashboardCard;
import com.aimanage.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*")
public class DashboardController {

    @Autowired
    private DashboardService dashboardService;

    @GetMapping("/list")
    public Result<List<Dashboard>> list() {
        return Result.success(dashboardService.list());
    }

    @GetMapping("/{id}")
    public Result<Map<String, Object>> getById(@PathVariable Long id) {
        return dashboardService.getById(id).map(dashboard -> {
            Map<String, Object> result = new HashMap<>();
            result.put("dashboard", dashboard);
            result.put("cards", dashboardService.getCardsByDashboardId(id));
            return Result.success(result);
        }).orElse(Result.error("仪表盘不存在"));
    }

    @PostMapping("/create")
    public Result<Dashboard> create(@RequestBody Dashboard dashboard) {
        Dashboard created = dashboardService.create(dashboard);
        return Result.success(created);
    }

    @PutMapping("/{id}")
    public Result<Dashboard> update(@PathVariable Long id, @RequestBody Dashboard dashboard) {
        dashboard.setId(id);
        Dashboard updated = dashboardService.update(dashboard);
        return updated != null ? Result.success(updated) : Result.error("更新失败");
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        dashboardService.delete(id);
        return Result.success(null);
    }

    @GetMapping("/{id}/cards")
    public Result<List<DashboardCard>> getCards(@PathVariable Long id) {
        List<DashboardCard> cards = dashboardService.getCardsByDashboardId(id);
        return Result.success(cards);
    }

    @PostMapping("/{id}/card")
    public Result<DashboardCard> createCard(@PathVariable Long id, @RequestBody DashboardCard card) {
        DashboardCard created = dashboardService.createCard(id, card);
        return created != null ? Result.success(created) : Result.error("创建卡片失败");
    }

    @PutMapping("/card/{cardId}")
    public Result<DashboardCard> updateCard(@PathVariable Long cardId, @RequestBody DashboardCard card) {
        card.setId(cardId);
        DashboardCard updated = dashboardService.updateCard(card);
        return updated != null ? Result.success(updated) : Result.error("更新卡片失败");
    }

    @DeleteMapping("/card/{cardId}")
    public Result<Void> deleteCard(@PathVariable Long cardId) {
        dashboardService.deleteCard(cardId);
        return Result.success(null);
    }

    @PostMapping("/query")
    public Result<Map<String, Object>> executeQuery(@RequestBody Map<String, Object> request) {
        Long datasourceId = request.get("datasourceId") != null
                ? ((Number) request.get("datasourceId")).longValue()
                : null;
        String sql = (String) request.get("sql");
        Map<String, Object> result = new HashMap<>();
        result.put("data", List.of());
        result.put("total", 0);
        return Result.success(result);
    }
}
