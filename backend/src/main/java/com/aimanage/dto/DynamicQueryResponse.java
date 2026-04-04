package com.aimanage.dto;

import java.util.List;
import java.util.Map;

public class DynamicQueryResponse {
    private boolean success;
    private List<Map<String, Object>> data;
    private long total;
    private String message;

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
    public List<Map<String, Object>> getData() { return data; }
    public void setData(List<Map<String, Object>> data) { this.data = data; }
    public long getTotal() { return total; }
    public void setTotal(long total) { this.total = total; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
