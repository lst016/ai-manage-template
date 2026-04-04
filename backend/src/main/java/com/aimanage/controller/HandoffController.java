package com.aimanage.controller;

import com.aimanage.dto.HandoffRequest;
import com.aimanage.dto.HandoffTicket;
import com.aimanage.service.HandoffService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class HandoffController {

    private final HandoffService handoffService;

    public HandoffController(HandoffService handoffService) {
        this.handoffService = handoffService;
    }

    /**
     * 创建需求转接工单
     */
    @PostMapping("/handoff")
    public Result<HandoffTicket> createTicket(@RequestBody HandoffRequest request) {
        HandoffTicket ticket = handoffService.createTicket(request);
        return Result.success(ticket);
    }

    /**
     * 获取工单状态
     */
    @GetMapping("/handoff/{ticketId}")
    public Result<HandoffTicket> getTicket(@PathVariable String ticketId) {
        HandoffTicket ticket = handoffService.getTicket(ticketId);
        if (ticket == null) {
            return Result.error("工单不存在");
        }
        return Result.success(ticket);
    }

    /**
     * 更新工单状态（内部接口）
     */
    @PutMapping("/handoff/{ticketId}")
    public Result<HandoffTicket> updateTicket(
            @PathVariable String ticketId,
            @RequestParam String status,
            @RequestParam(required = false) String assignee,
            @RequestParam(required = false) String result) {
        HandoffTicket ticket = handoffService.updateTicket(ticketId, status, assignee, result);
        if (ticket == null) {
            return Result.error("工单不存在");
        }
        return Result.success(ticket);
    }
}
