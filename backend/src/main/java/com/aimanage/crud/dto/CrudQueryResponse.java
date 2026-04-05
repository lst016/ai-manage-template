package com.aimanage.crud.dto;

import java.util.List;
import java.util.Map;

public class CrudQueryResponse {
    private List<Map<String, Object>> records;
    private Long total;
    private Integer page;
    private Integer pageSize;

    public List<Map<String, Object>> getRecords() { return records; }
    public void setRecords(List<Map<String, Object>> records) { this.records = records; }
    public Long getTotal() { return total; }
    public void setTotal(Long total) { this.total = total; }
    public Integer getPage() { return page; }
    public void setPage(Integer page) { this.page = page; }
    public Integer getPageSize() { return pageSize; }
    public void setPageSize(Integer pageSize) { this.pageSize = pageSize; }
}
