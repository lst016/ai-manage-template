package com.aimanage.service;

import com.aimanage.entity.ScheduledJob;
import com.aimanage.repository.ScheduledJobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ScheduledJobService {
    
    @Autowired
    private ScheduledJobRepository scheduledJobRepository;
    
    public List<ScheduledJob> list() {
        return scheduledJobRepository.findAll();
    }
    
    public ScheduledJob create(ScheduledJob job) {
        return scheduledJobRepository.save(job);
    }
    
    public ScheduledJob update(ScheduledJob job) {
        return scheduledJobRepository.save(job);
    }
    
    public void delete(Long id) {
        scheduledJobRepository.deleteById(id);
    }
    
    public ScheduledJob toggle(Long id) {
        ScheduledJob job = scheduledJobRepository.findById(id).orElse(null);
        if (job != null) {
            job.setStatus(job.getStatus() == 1 ? 0 : 1);
            return scheduledJobRepository.save(job);
        }
        return null;
    }
}
