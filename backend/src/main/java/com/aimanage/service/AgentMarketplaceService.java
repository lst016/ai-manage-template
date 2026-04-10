package com.aimanage.service;

import com.aimanage.entity.MarketplaceAgent;
import com.aimanage.repository.MarketplaceAgentRepository;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AgentMarketplaceService {
    
    private final MarketplaceAgentRepository marketplaceRepository;
    
    public AgentMarketplaceService(MarketplaceAgentRepository marketplaceRepository) {
        this.marketplaceRepository = marketplaceRepository;
    }
    
    public MarketplaceAgent publishAgent(Long agentId, String name, String category, BigDecimal price) {
        MarketplaceAgent agent = new MarketplaceAgent();
        agent.setAgentId(agentId);
        agent.setName(name);
        agent.setCategory(category);
        agent.setPrice(price);
        agent.setRating(BigDecimal.ZERO);
        agent.setInstallCount(0);
        agent.setStatus(MarketplaceAgent.AgentMarketStatus.PUBLISHED);
        agent.setPublishedAt(LocalDateTime.now());
        return marketplaceRepository.save(agent);
    }
    
    public MarketplaceAgent updateAgent(Long marketplaceAgentId, String name, String description, String category, BigDecimal price) {
        MarketplaceAgent agent = marketplaceRepository.findById(marketplaceAgentId)
                .orElseThrow(() -> new RuntimeException("Marketplace agent not found: " + marketplaceAgentId));
        
        if (name != null) agent.setName(name);
        if (description != null) agent.setDescription(description);
        if (category != null) agent.setCategory(category);
        if (price != null) agent.setPrice(price);
        
        return marketplaceRepository.save(agent);
    }
    
    public MarketplaceAgent rateAgent(Long marketplaceAgentId, BigDecimal rating) {
        MarketplaceAgent agent = marketplaceRepository.findById(marketplaceAgentId)
                .orElseThrow(() -> new RuntimeException("Marketplace agent not found: " + marketplaceAgentId));
        
        BigDecimal currentTotal = agent.getRating().multiply(BigDecimal.valueOf(agent.getInstallCount()));
        int newCount = agent.getInstallCount() + 1;
        BigDecimal newRating = currentTotal.add(rating).divide(BigDecimal.valueOf(newCount), 2, RoundingMode.HALF_UP);
        
        agent.setRating(newRating);
        agent.setInstallCount(newCount);
        
        return marketplaceRepository.save(agent);
    }
    
    public MarketplaceAgent installAgent(Long marketplaceAgentId) {
        MarketplaceAgent agent = marketplaceRepository.findById(marketplaceAgentId)
                .orElseThrow(() -> new RuntimeException("Marketplace agent not found: " + marketplaceAgentId));
        
        agent.setInstallCount(agent.getInstallCount() + 1);
        return marketplaceRepository.save(agent);
    }
    
    public List<MarketplaceAgent> getAgentsByCategory(String category) {
        return marketplaceRepository.findByStatusAndCategory(
                MarketplaceAgent.AgentMarketStatus.PUBLISHED, category);
    }
    
    public List<MarketplaceAgent> getFeaturedAgents() {
        return marketplaceRepository.findTop10ByStatusOrderByInstallCountDesc(
                MarketplaceAgent.AgentMarketStatus.PUBLISHED);
    }
    
    public List<MarketplaceAgent> getAllPublishedAgents() {
        return marketplaceRepository.findByStatus(MarketplaceAgent.AgentMarketStatus.PUBLISHED);
    }
    
    public List<String> getCategories() {
        List<MarketplaceAgent> agents = marketplaceRepository.findByStatus(MarketplaceAgent.AgentMarketStatus.PUBLISHED);
        return agents.stream()
                .map(MarketplaceAgent::getCategory)
                .filter(Objects::nonNull)
                .distinct()
                .sorted()
                .collect(Collectors.toList());
    }
    
    public MarketplaceAgent unpublishAgent(Long marketplaceAgentId) {
        MarketplaceAgent agent = marketplaceRepository.findById(marketplaceAgentId)
                .orElseThrow(() -> new RuntimeException("Marketplace agent not found: " + marketplaceAgentId));
        
        agent.setStatus(MarketplaceAgent.AgentMarketStatus.UNPUBLISHED);
        return marketplaceRepository.save(agent);
    }
}
