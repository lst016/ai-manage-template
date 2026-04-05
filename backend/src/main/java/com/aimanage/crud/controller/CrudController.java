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
}
