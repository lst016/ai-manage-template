package com.aimanage.service;

import com.aimanage.entity.Dashboard;
import com.aimanage.entity.DashboardCard;
import com.aimanage.repository.DashboardCardRepository;
import com.aimanage.repository.DashboardRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class DashboardService {

    @Autowired
    private DashboardRepository dashboardRepository;

    @Autowired
    private DashboardCardRepository dashboardCardRepository;

    public List<Dashboard> list() {
        return dashboardRepository.findByDeletedFalse();
    }

    public Optional<Dashboard> getById(Long id) {
        return dashboardRepository.findByIdAndDeletedFalse(id);
    }

    @Transactional
    public Dashboard create(Dashboard dashboard) {
        dashboard.setCreatedAt(LocalDateTime.now());
        dashboard.setUpdatedAt(LocalDateTime.now());
        dashboard.setDeleted(0);
        return dashboardRepository.save(dashboard);
    }

    @Transactional
    public Dashboard update(Dashboard dashboard) {
        Optional<Dashboard> existing = dashboardRepository.findByIdAndDeletedFalse(dashboard.getId());
        if (existing.isPresent()) {
            Dashboard d = existing.get();
            d.setName(dashboard.getName());
            d.setDescription(dashboard.getDescription());
            d.setLayoutConfig(dashboard.getLayoutConfig());
            d.setDatasourceId(dashboard.getDatasourceId());
            d.setUpdatedAt(LocalDateTime.now());
            return dashboardRepository.save(d);
        }
        return null;
    }

    @Transactional
    public void delete(Long id) {
        Optional<Dashboard> existing = dashboardRepository.findByIdAndDeletedFalse(id);
        if (existing.isPresent()) {
            Dashboard d = existing.get();
            d.setDeleted(1);
            d.setUpdatedAt(LocalDateTime.now());
            dashboardRepository.save(d);
            dashboardCardRepository.deleteByDashboard_Id(id);
        }
    }

    public List<DashboardCard> getCardsByDashboardId(Long dashboardId) {
        return dashboardCardRepository.findByDashboard_IdAndDeletedFalse(dashboardId);
    }

    @Transactional
    public DashboardCard createCard(Long dashboardId, DashboardCard card) {
        Optional<Dashboard> dashboard = dashboardRepository.findByIdAndDeletedFalse(dashboardId);
        if (dashboard.isPresent()) {
            card.setDashboard(dashboard.get());
            card.setCreatedAt(LocalDateTime.now());
            card.setUpdatedAt(LocalDateTime.now());
            card.setDeleted(0);
            return dashboardCardRepository.save(card);
        }
        return null;
    }

    @Transactional
    public DashboardCard updateCard(DashboardCard card) {
        Optional<DashboardCard> existing = dashboardCardRepository.findById(card.getId());
        if (existing.isPresent()) {
            DashboardCard c = existing.get();
            c.setCardType(card.getCardType());
            c.setTitle(card.getTitle());
            c.setChartConfig(card.getChartConfig());
            c.setQueryConfig(card.getQueryConfig());
            c.setPositionX(card.getPositionX());
            c.setPositionY(card.getPositionY());
            c.setWidth(card.getWidth());
            c.setHeight(card.getHeight());
            c.setSortOrder(card.getSortOrder());
            c.setUpdatedAt(LocalDateTime.now());
            return dashboardCardRepository.save(c);
        }
        return null;
    }

    @Transactional
    public void deleteCard(Long cardId) {
        Optional<DashboardCard> existing = dashboardCardRepository.findById(cardId);
        if (existing.isPresent()) {
            DashboardCard c = existing.get();
            c.setDeleted(1);
            c.setUpdatedAt(LocalDateTime.now());
            dashboardCardRepository.save(c);
        }
    }
}
