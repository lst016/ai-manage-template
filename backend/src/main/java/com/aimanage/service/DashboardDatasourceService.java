package com.aimanage.service;

import com.aimanage.entity.DataSource;
import com.aimanage.repository.DataSourceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class DashboardDatasourceService {

    @Autowired
    private DataSourceRepository dataSourceRepository;

    public List<DataSource> list() {
        return dataSourceRepository.findByDeletedFalse();
    }

    public Optional<DataSource> getById(Long id) {
        return dataSourceRepository.findById(id).filter(ds -> ds.getDeleted() == 0);
    }

    @Transactional
    public DataSource create(DataSource dataSource) {
        dataSource.setCreatedAt(LocalDateTime.now());
        dataSource.setUpdatedAt(LocalDateTime.now());
        dataSource.setDeleted(0);
        return dataSourceRepository.save(dataSource);
    }

    @Transactional
    public DataSource update(DataSource dataSource) {
        Optional<DataSource> existing = dataSourceRepository.findById(dataSource.getId())
                .filter(ds -> ds.getDeleted() == 0);
        if (existing.isPresent()) {
            DataSource d = existing.get();
            d.setName(dataSource.getName());
            d.setType(dataSource.getType());
            d.setConfig(dataSource.getConfig());
            d.setUpdatedAt(LocalDateTime.now());
            return dataSourceRepository.save(d);
        }
        return null;
    }

    @Transactional
    public void delete(Long id) {
        Optional<DataSource> existing = dataSourceRepository.findById(id)
                .filter(ds -> ds.getDeleted() == 0);
        if (existing.isPresent()) {
            DataSource d = existing.get();
            d.setDeleted(1);
            d.setUpdatedAt(LocalDateTime.now());
            dataSourceRepository.save(d);
        }
    }

    public Map<String, Object> testConnection(DataSource dataSource) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "连接成功");
        return result;
    }

    public Map<String, Object> executeQuery(Long datasourceId, String sql) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", List.of());
        result.put("message", "查询执行成功（模拟）");
        return result;
    }
}
