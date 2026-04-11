package com.aimanage.controller;

import com.aimanage.entity.Funnel;
import com.aimanage.entity.FunnelResult;
import com.aimanage.service.FunnelAnalysisService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/funnel-analysis")
@CrossOrigin(origins = "*")
public class FunnelAnalysisController {

    @Autowired
    private FunnelAnalysisService funnelAnalysisService;

    /**
     * GET /api/funnel-analysis/list - 漏斗列表
     */
    @GetMapping("/list")
    public Result<List<Funnel>> listFunnels() {
        return Result.success(funnelAnalysisService.findAllFunnels());
    }

    /**
     * POST /api/funnel-analysis/create - 创建漏斗
     */
    @PostMapping("/create")
    public Result<Funnel> createFunnel(@RequestBody Funnel funnel) {
        Funnel created = funnelAnalysisService.createFunnel(funnel);
        return Result.success(created);
    }

    /**
     * GET /api/funnel-analysis/{id} - 漏斗详情
     */
    @GetMapping("/{id}")
    public Result<Funnel> getFunnel(@PathVariable Long id) {
        Funnel funnel = funnelAnalysisService.findFunnelById(id);
        if (funnel == null) {
            return Result.error("漏斗不存在");
        }
        return Result.success(funnel);
    }

    /**
     * PUT /api/funnel-analysis/{id} - 更新漏斗
     */
    @PutMapping("/{id}")
    public Result<Funnel> updateFunnel(@PathVariable Long id, @RequestBody Funnel funnel) {
        Funnel updated = funnelAnalysisService.updateFunnel(id, funnel);
        if (updated == null) {
            return Result.error("漏斗不存在");
        }
        return Result.success(updated);
    }

    /**
     * DELETE /api/funnel-analysis/{id} - 删除漏斗
     */
    @DeleteMapping("/{id}")
    public Result<Void> deleteFunnel(@PathVariable Long id) {
        boolean deleted = funnelAnalysisService.deleteFunnel(id);
        if (!deleted) {
            return Result.error("漏斗不存在");
        }
        return Result.success(null);
    }

    /**
     * POST /api/funnel-analysis/{id}/calculate - 计算漏斗结果
     */
    @PostMapping("/{id}/calculate")
    public Result<FunnelResult> calculateFunnel(@PathVariable Long id) {
        try {
            FunnelResult result = funnelAnalysisService.calculateFunnel(id);
            return Result.success(result);
        } catch (RuntimeException e) {
            return Result.error(e.getMessage());
        }
    }

    /**
     * GET /api/funnel-analysis/{id}/results - 历史结果
     */
    @GetMapping("/{id}/results")
    public Result<List<FunnelResult>> getFunnelResults(@PathVariable Long id) {
        return Result.success(funnelAnalysisService.getFunnelResults(id));
    }
}
