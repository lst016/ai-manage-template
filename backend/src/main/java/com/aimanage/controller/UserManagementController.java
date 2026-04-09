package com.aimanage.controller;

import com.aimanage.dto.DeptTreeDTO;
import com.aimanage.dto.UserDetailDTO;
import com.aimanage.entity.SysUser;
import com.aimanage.service.UserManagementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "*")
public class UserManagementController {
    
    @Autowired
    private UserManagementService userManagementService;
    
    /**
     * 获取用户列表（分页）
     */
    @GetMapping("/list")
    public Result<Page<SysUser>> listUsers(
            @RequestParam(required = false) Long deptId,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createTime"));
            Page<SysUser> users = userManagementService.listUsers(pageable, deptId, keyword);
            return Result.success(users);
        } catch (Exception e) {
            return Result.error("获取用户列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取用户详情
     */
    @GetMapping("/{id}")
    public Result<UserDetailDTO> getUser(@PathVariable Long id) {
        try {
            UserDetailDTO user = userManagementService.getUser(id);
            if (user != null) {
                return Result.success(user);
            } else {
                return Result.error("用户不存在");
            }
        } catch (Exception e) {
            return Result.error("获取用户详情失败: " + e.getMessage());
        }
    }
    
    /**
     * 创建用户
     */
    @PostMapping("/create")
    public Result<Long> createUser(@RequestBody Map<String, Object> request) {
        try {
            String username = (String) request.get("username");
            String email = (String) request.get("email");
            Long deptId = request.get("deptId") != null ? ((Number) request.get("deptId")).longValue() : null;
            
            @SuppressWarnings("unchecked")
            List<Number> roleIdList = (List<Number>) request.get("roleIds");
            List<Long> roleIds = roleIdList != null ? roleIdList.stream()
                .map(Number::longValue)
                .collect(java.util.stream.Collectors.toList()) : null;
            
            Long createdBy = request.get("createdBy") != null ? ((Number) request.get("createdBy")).longValue() : null;
            
            SysUser user = userManagementService.createUser(username, email, deptId, roleIds, createdBy);
            return Result.success(user.getId());
        } catch (Exception e) {
            return Result.error("创建用户失败: " + e.getMessage());
        }
    }
    
    /**
     * 更新用户
     */
    @PutMapping("/{id}")
    public Result<Boolean> updateUser(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        try {
            Long deptId = request.get("deptId") != null ? ((Number) request.get("deptId")).longValue() : null;
            
            @SuppressWarnings("unchecked")
            List<Number> roleIdList = (List<Number>) request.get("roleIds");
            List<Long> roleIds = roleIdList != null ? roleIdList.stream()
                .map(Number::longValue)
                .collect(java.util.stream.Collectors.toList()) : null;
            
            boolean success = userManagementService.updateUser(id, deptId, roleIds);
            return Result.success(success);
        } catch (Exception e) {
            return Result.error("更新用户失败: " + e.getMessage());
        }
    }
    
    /**
     * 删除用户
     */
    @DeleteMapping("/{id}")
    public Result<Boolean> deleteUser(@PathVariable Long id) {
        try {
            boolean deleted = userManagementService.deleteUser(id);
            return Result.success(deleted);
        } catch (Exception e) {
            return Result.error("删除用户失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取部门树
     */
    @GetMapping("/dept-tree")
    public Result<List<DeptTreeDTO>> getDeptTree() {
        try {
            List<DeptTreeDTO> tree = userManagementService.getDeptTree();
            return Result.success(tree);
        } catch (Exception e) {
            return Result.error("获取部门树失败: " + e.getMessage());
        }
    }
}