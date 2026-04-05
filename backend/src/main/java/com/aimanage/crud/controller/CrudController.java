package com.aimanage.crud.controller;

import com.aimanage.controller.Result;
import com.aimanage.crud.dto.*;
import com.aimanage.crud.service.CrudService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/crud")
@CrossOrigin(origins = "*")
public class CrudController {

    @Autowired
    private CrudService crudService;

    /**
     * 通用查询
     */
    @PostMapping("/query")
    public Result<CrudQueryResponse> query(@RequestBody CrudQueryRequest request) {
        return Result.success(crudService.query(request));
    }

    /**
     * 通用新增
     */
    @PostMapping("/create")
    public Result<Long> create(@RequestBody CrudCreateRequest request) {
        return Result.success(crudService.create(request));
    }

    /**
     * 通用更新
     */
    @PostMapping("/update")
    public Result<Boolean> update(@RequestBody CrudUpdateRequest request) {
        return Result.success(crudService.update(request));
    }

    /**
     * 通用删除
     */
    @PostMapping("/delete")
    public Result<Boolean> delete(@RequestBody CrudDeleteRequest request) {
        return Result.success(crudService.delete(request));
    }

    /**
     * 批量删除
     */
    @PostMapping("/batch-delete")
    public Result<Integer> batchDelete(@RequestBody BatchDeleteRequest request) {
        int count = crudService.batchDelete(request.getTable(), request.getIds());
        return Result.success(count);
    }

    /**
     * 软删除
     */
    @PostMapping("/soft-delete")
    public Result<Integer> softDelete(@RequestBody SoftDeleteRequest request) {
        int count = crudService.softDelete(request.getTable(), request.getId(), request.getSoftDeleteField());
        return Result.success(count);
    }

    /**
     * 乐观锁更新
     */
    @PostMapping("/update-with-version")
    public Result<Boolean> updateWithVersion(@RequestBody VersionedUpdateRequest request) {
        crudService.updateWithVersion(
            request.getTable(),
            request.getId(),
            request.getData(),
            request.getVersion()
        );
        return Result.success(true);
    }
}
