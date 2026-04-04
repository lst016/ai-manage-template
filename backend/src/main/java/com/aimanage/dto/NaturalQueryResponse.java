package com.aimanage.dto;

import java.util.List;

public class NaturalQueryResponse {
    private List<DynamicQueryRequest.SearchCondition> conditions;
    private List<DynamicQueryRequest.OrderCondition> orders;
    private String explanation;
    
    public List<DynamicQueryRequest.SearchCondition> getConditions() { return conditions; }
    public void setConditions(List<DynamicQueryRequest.SearchCondition> conditions) { this.conditions = conditions; }
    public List<DynamicQueryRequest.OrderCondition> getOrders() { return orders; }
    public void setOrders(List<DynamicQueryRequest.OrderCondition> orders) { this.orders = orders; }
    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
}