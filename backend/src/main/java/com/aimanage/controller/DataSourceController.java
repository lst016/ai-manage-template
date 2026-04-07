package com.aimanage.controller;

import com.aimanage.entity.DataSource;
import com.aimanage.service.DashboardDatasourceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/datasource")
@CrossOrigin(origins = "*")
public class DataSourceController {

    @Autowired
    private DashboardDatasourceService dataSourceService;

    @GetMapping("/list")
    public Result<?> list() {
        return Result.success(dataSourceService.list());
    }

    @GetMapping("/{id}")
    public Result<?> getById(@PathVariable Long id) {
        return dataSourceService.getById(id)
                .map(Result::success)
                .orElse(Result.error("数据源不存在"));
    }

    @PostMapping("/create")
    public Result<?> create(@RequestBody DataSource dataSource) {
        return Result.success(dataSourceService.create(dataSource));
    }

    @PutMapping("/{id}")
    public Result<?> update(@PathVariable Long id, @RequestBody DataSource dataSource) {
        dataSource.setId(id);
        DataSource updated = dataSourceService.update(dataSource);
        return updated != null ? Result.success(updated) : Result.error("更新失败");
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        dataSourceService.delete(id);
        return Result.success(null);
    }

    @PostMapping("/test")
    public Result<?> testConnection(@RequestBody DataSource dataSource) {
        Map<String, Object> result = dataSourceService.testConnection(dataSource);
        return Result.success(result);
    }
}
