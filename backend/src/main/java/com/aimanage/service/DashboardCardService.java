package com.aimanage.service;

import com.aimanage.entity.DashboardCard;
import com.aimanage.repository.DashboardCardRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * 仪表盘卡片Service
 */
@Service
@RequiredArgsConstructor
public class DashboardCardService {
    
    private final DashboardCardRepository dashboardCardRepository;
    
    /**
     * 获取所有卡片
     */
    public List<DashboardCard> list() {
        return dashboardCardRepository.findAll();
    }
    
    /**
     * 根据ID获取卡片
     */
    public Optional<DashboardCard> getById(Long id) {
        return dashboardCardRepository.findById(id);
    }
    
    /**
     * 根据仪表盘ID获取所有卡片
     */
    public List<DashboardCard> findByDashboardId(Long dashboardId) {
        return dashboardCardRepository.findByDashboard_Id(dashboardId);
    }
    
    /**
     * 创建卡片
     */
    @Transactional
    public DashboardCard create(DashboardCard card) {
        return dashboardCardRepository.save(card);
    }
    
    /**
     * 更新卡片
     */
    @Transactional
    public DashboardCard update(Long id, DashboardCard card) {
        card.setId(id);
        return dashboardCardRepository.save(card);
    }
    
    /**
     * 删除卡片
     */
    @Transactional
    public void delete(Long id) {
        dashboardCardRepository.deleteById(id);
    }
    
    /**
     * 根据仪表盘ID删除所有卡片
     */
    @Transactional
    public void deleteByDashboardId(Long dashboardId) {
        dashboardCardRepository.deleteByDashboard_Id(dashboardId);
    }
}
