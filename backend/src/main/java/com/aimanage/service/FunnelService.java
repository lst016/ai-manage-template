package com.aimanage.service;

import com.aimanage.entity.Funnel;
import com.aimanage.entity.FunnelResult;
import com.aimanage.entity.FunnelStep;
import com.aimanage.repository.FunnelRepository;
import com.aimanage.repository.FunnelResultRepository;
import com.aimanage.repository.FunnelStepRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
public class FunnelService {

    @Autowired
    private FunnelRepository funnelRepository;

    @Autowired
    private FunnelStepRepository funnelStepRepository;

    @Autowired
    private FunnelResultRepository funnelResultRepository;

    public Funnel create(Funnel funnel) {
        log.info("Creating funnel: {}", funnel.getName());
        return funnelRepository.save(funnel);
    }

    public Optional<Funnel> getById(Long id) {
        return funnelRepository.findById(id);
    }

    public Page<Funnel> list(Pageable pageable) {
        return funnelRepository.findAll(pageable);
    }

    public List<Funnel> listByStatus(String status) {
        return funnelRepository.findByStatus(status);
    }

    public Funnel update(Long id, Funnel funnel) {
        Optional<Funnel> existing = funnelRepository.findById(id);
        if (existing.isPresent()) {
            Funnel f = existing.get();
            f.setName(funnel.getName());
            f.setDescription(funnel.getDescription());
            f.setSteps(funnel.getSteps());
            f.setFilterConfig(funnel.getFilterConfig());
            f.setStatus(funnel.getStatus());
            return funnelRepository.save(f);
        }
        return null;
    }

    public void delete(Long id) {
        funnelRepository.deleteById(id);
        funnelStepRepository.findByFunnelIdOrderByOrderNumAsc(id)
            .forEach(step -> funnelStepRepository.deleteById(step.getId()));
    }

    public List<FunnelStep> getSteps(Long funnelId) {
        return funnelStepRepository.findByFunnelIdOrderByOrderNumAsc(funnelId);
    }

    public FunnelStep addStep(Long funnelId, FunnelStep step) {
        step.setFunnelId(funnelId);
        return funnelStepRepository.save(step);
    }

    public void reorderSteps(Long funnelId, List<Long> stepIds) {
        for (int i = 0; i < stepIds.size(); i++) {
            Optional<FunnelStep> stepOpt = funnelStepRepository.findById(stepIds.get(i));
            if (stepOpt.isPresent() && stepOpt.get().getFunnelId().equals(funnelId)) {
                FunnelStep step = stepOpt.get();
                step.setOrderNum(i + 1);
                funnelStepRepository.save(step);
            }
        }
    }

    public List<FunnelResult> analyze(Long funnelId) {
        log.info("Analyzing funnel: {}", funnelId);
        List<FunnelStep> steps = funnelStepRepository.findByFunnelIdOrderByOrderNumAsc(funnelId);
        LocalDate today = LocalDate.now();
        
        long baseUsers = 1000L;
        for (FunnelStep step : steps) {
            FunnelResult result = new FunnelResult();
            result.setFunnelId(funnelId);
            result.setDate(today);
            result.setStepId(step.getId());
            result.setStepName(step.getName());
            result.setUserCount(baseUsers);
            result.setConversionRate(1.0);
            result.setDroppedUsers(0L);
            funnelResultRepository.save(result);
            
            baseUsers = (long) (baseUsers * (0.5 + Math.random() * 0.4));
        }
        
        return funnelResultRepository.findByFunnelId(funnelId);
    }

    public List<FunnelResult> getResults(Long funnelId) {
        return funnelResultRepository.findByFunnelId(funnelId);
    }
}
