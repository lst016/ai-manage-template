package com.aimanage.service;

import com.aimanage.entity.ModelRouter;
import com.aimanage.repository.ModelRouterRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ModelRouterService {

    private final ModelRouterRepository routerRepository;

    public ModelRouterService(ModelRouterRepository routerRepository) {
        this.routerRepository = routerRepository;
    }

    public List<ModelRouter> listRouters() {
        return routerRepository.findAll();
    }

    public List<ModelRouter> getActiveRouters() {
        return routerRepository.findByIsActiveTrueOrderByPriorityAsc();
    }

    public ModelRouter createRouter(String name, String conditionField, String conditionOperator, 
            String conditionValue, String targetModelKey, Integer priority) {
        ModelRouter router = new ModelRouter();
        router.setName(name);
        router.setConditionField(conditionField);
        router.setConditionOperator(conditionOperator);
        router.setConditionValue(conditionValue);
        router.setTargetModelKey(targetModelKey);
        router.setPriority(priority);
        router.setIsActive(true);
        return routerRepository.save(router);
    }

    public ModelRouter updateRouter(Long id, String name, String conditionField, String conditionOperator,
            String conditionValue, String targetModelKey, Integer priority, Boolean isActive) {
        ModelRouter router = routerRepository.findById(id).orElse(null);
        if (router == null) return null;
        if (name != null) router.setName(name);
        if (conditionField != null) router.setConditionField(conditionField);
        if (conditionOperator != null) router.setConditionOperator(conditionOperator);
        if (conditionValue != null) router.setConditionValue(conditionValue);
        if (targetModelKey != null) router.setTargetModelKey(targetModelKey);
        if (priority != null) router.setPriority(priority);
        if (isActive != null) router.setIsActive(isActive);
        return routerRepository.save(router);
    }

    public void deleteRouter(Long id) {
        routerRepository.deleteById(id);
    }

    public String route(Map<String, Object> context) {
        List<ModelRouter> routers = routerRepository.findByIsActiveTrueOrderByPriorityAsc();
        
        for (ModelRouter router : routers) {
            if (matchesCondition(context, router)) {
                return router.getTargetModelKey();
            }
        }
        
        return "default";
    }

    private boolean matchesCondition(Map<String, Object> context, ModelRouter router) {
        Object fieldValue = context.get(router.getConditionField());
        if (fieldValue == null) return false;
        
        String actual = String.valueOf(fieldValue);
        String expected = router.getConditionValue();
        String operator = router.getConditionOperator();
        
        switch (operator) {
            case "eq":
                return actual.equals(expected);
            case "ne":
                return !actual.equals(expected);
            case "gt":
                try {
                    return Double.parseDouble(actual) > Double.parseDouble(expected);
                } catch (NumberFormatException e) {
                    return false;
                }
            case "lt":
                try {
                    return Double.parseDouble(actual) < Double.parseDouble(expected);
                } catch (NumberFormatException e) {
                    return false;
                }
            case "contains":
                return actual.contains(expected);
            case "startsWith":
                return actual.startsWith(expected);
            case "endsWith":
                return actual.endsWith(expected);
            default:
                return false;
        }
    }
}
