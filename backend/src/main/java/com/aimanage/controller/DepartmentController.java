package com.aimanage.controller;

import com.aimanage.entity.SysDepartment;
import com.aimanage.service.DepartmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 部门管理控制器
 */
@RestController
@RequestMapping("/api/department")
@CrossOrigin(origins = "*")
public class DepartmentController {

    @Autowired
    private DepartmentService departmentService;

    /**
     * 获取部门列表
     */
    @GetMapping("/list")
    public Result<List<SysDepartment>> listDepartments() {
        try {
            List<SysDepartment> departments = departmentService.listDepartments();
            return Result.success(departments);
        } catch (Exception e) {
            return Result.error("获取部门列表失败: " + e.getMessage());
        }
    }

    /**
     * 获取部门树
     */
    @GetMapping("/tree")
    public Result<List<Map<String, Object>>> getDepartmentTree() {
        try {
            List<SysDepartment> departments = departmentService.listDepartments();
            List<Map<String, Object>> tree = buildTree(departments);
            return Result.success(tree);
        } catch (Exception e) {
            return Result.error("获取部门树失败: " + e.getMessage());
        }
    }

    /**
     * 获取部门详情
     */
    @GetMapping("/{id}")
    public Result<SysDepartment> getDepartment(@PathVariable Long id) {
        try {
            SysDepartment dept = departmentService.getDepartment(id);
            if (dept != null) {
                return Result.success(dept);
            } else {
                return Result.error("部门不存在");
            }
        } catch (Exception e) {
            return Result.error("获取部门详情失败: " + e.getMessage());
        }
    }

    /**
     * 创建部门
     */
    @PostMapping
    public Result<SysDepartment> createDepartment(@RequestBody Map<String, Object> req) {
        try {
            SysDepartment dept = new SysDepartment();
            dept.setDeptName((String) req.get("deptName"));
            dept.setDeptCode((String) req.get("deptCode"));
            dept.setParentId(req.get("parentId") != null ? ((Number) req.get("parentId")).longValue() : 0L);
            dept.setSortOrder(req.get("sort") != null ? ((Number) req.get("sort")).intValue() : 0);
            dept.setLeaderUserId(req.get("leaderUserId") != null ? ((Number) req.get("leaderUserId")).longValue() : null);
            dept.setStatus(req.get("status") != null ? ((Number) req.get("status")).intValue() : 1);

            SysDepartment created = departmentService.createDepartment(dept);
            return Result.success(created);
        } catch (Exception e) {
            return Result.error("创建部门失败: " + e.getMessage());
        }
    }

    /**
     * 更新部门
     */
    @PutMapping("/{id}")
    public Result<SysDepartment> updateDepartment(@PathVariable Long id, @RequestBody Map<String, Object> req) {
        try {
            SysDepartment dept = new SysDepartment();
            dept.setDeptName((String) req.get("deptName"));
            dept.setDeptCode((String) req.get("deptCode"));
            dept.setParentId(req.get("parentId") != null ? ((Number) req.get("parentId")).longValue() : 0L);
            dept.setSortOrder(req.get("sort") != null ? ((Number) req.get("sort")).intValue() : 0);
            dept.setLeaderUserId(req.get("leaderUserId") != null ? ((Number) req.get("leaderUserId")).longValue() : null);
            dept.setStatus(req.get("status") != null ? ((Number) req.get("status")).intValue() : 1);

            SysDepartment updated = departmentService.updateDepartment(id, dept);
            if (updated != null) {
                return Result.success(updated);
            } else {
                return Result.error("部门不存在");
            }
        } catch (Exception e) {
            return Result.error("更新部门失败: " + e.getMessage());
        }
    }

    /**
     * 删除部门
     */
    @DeleteMapping("/{id}")
    public Result<Void> deleteDepartment(@PathVariable Long id) {
        try {
            boolean success = departmentService.deleteDepartment(id);
            if (success) {
                return Result.success(null);
            } else {
                return Result.error("删除失败：部门存在子部门或不存在");
            }
        } catch (Exception e) {
            return Result.error("删除部门失败: " + e.getMessage());
        }
    }

    /**
     * 将部门列表构建为树形结构
     */
    private List<Map<String, Object>> buildTree(List<SysDepartment> departments) {
        Map<Long, List<SysDepartment>> childrenMap = departments.stream()
                .filter(d -> d.getParentId() != null && d.getParentId() > 0)
                .collect(Collectors.groupingBy(SysDepartment::getParentId));

        List<SysDepartment> roots = departments.stream()
                .filter(d -> d.getParentId() == null || d.getParentId() == 0)
                .collect(Collectors.toList());

        return roots.stream().map(root -> convertToTreeNode(root, childrenMap)).collect(Collectors.toList());
    }

    private Map<String, Object> convertToTreeNode(SysDepartment dept, Map<Long, List<SysDepartment>> childrenMap) {
        Map<String, Object> node = new HashMap<>();
        node.put("id", dept.getId());
        node.put("key", dept.getId());
        node.put("title", dept.getDeptName());
        node.put("deptName", dept.getDeptName());
        node.put("deptCode", dept.getDeptCode());
        node.put("parentId", dept.getParentId());
        node.put("sort", dept.getSortOrder());
        node.put("status", dept.getStatus());

        if (childrenMap.containsKey(dept.getId())) {
            List<SysDepartment> children = childrenMap.get(dept.getId());
            node.put("children", children.stream()
                    .map(c -> convertToTreeNode(c, childrenMap))
                    .collect(Collectors.toList()));
        }

        return node;
    }
}
