package com.aimanage.controller;

import com.aimanage.dto.TablePermissionDTO;
import com.aimanage.security.CurrentUser;
import com.aimanage.service.PermissionService;
import com.aimanage.controller.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * 权限检查 API
 */
@RestController
@RequestMapping("/api/permission")
public class PermissionController {

    @Autowired
    private PermissionService permissionService;

    /**
     * 检查用户对指定表的权限
     */
    @GetMapping("/check/{tableName}")
    public Result<TablePermissionDTO> check(@PathVariable String tableName) {
        Long userId = CurrentUser.getUserId();
        if (userId == null) {
            userId = 0L; // 系统用户
        }
        TablePermissionDTO dto = permissionService.getTablePermission(tableName, userId);
        return Result.success(dto);
    }

    /**
     * 获取用户在某个表上的字段级权限状态
     */
    @GetMapping("/fields/{tableName}")
    public Result<Map<String, String>> getFieldPermissions(@PathVariable String tableName) {
        Long userId = CurrentUser.getUserId();
        if (userId == null) {
            userId = 0L;
        }

        Map<String, String> fieldPermissions = new HashMap<>();

        // 获取表权限
        TablePermissionDTO tablePerm = permissionService.getTablePermission(tableName, userId);

        // 返回表级权限信息
        Map<String, String> result = new HashMap<>();
        result.put("tablePermission", tablePerm.getPermission());
        result.put("allowQuery", String.valueOf(tablePerm.getAllowQuery()));
        result.put("allowInsert", String.valueOf(tablePerm.getAllowInsert()));
        result.put("allowUpdate", String.valueOf(tablePerm.getAllowUpdate()));
        result.put("allowDelete", String.valueOf(tablePerm.getAllowDelete()));
        result.put("allowExport", String.valueOf(tablePerm.getAllowExport()));

        return Result.success(result);
    }

    /**
     * 获取当前用户的数据范围
     */
    @GetMapping("/dataScope")
    public Result<String> getDataScope() {
        Long userId = CurrentUser.getUserId();
        if (userId == null) {
            return Result.success("ALL");
        }
        return Result.success(permissionService.getUserDataScope(userId).name());
    }

    /**
     * 获取当前用户信息
     */
    @GetMapping("/current")
    public Result<Map<String, Object>> getCurrentUser() {
        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("userId", CurrentUser.getUserId());
        userInfo.put("deptId", CurrentUser.getDeptId());
        userInfo.put("roleIds", CurrentUser.getRoleIds());
        userInfo.put("tenantId", CurrentUser.getTenantId());
        return Result.success(userInfo);
    }
}
