package com.aimanage.service;

import com.aimanage.entity.MlTrainingJob;
import com.aimanage.repository.MlTrainingJobRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Slf4j
@Service
public class MlTrainingService {

    private final MlTrainingJobRepository trainingJobRepository;

    public MlTrainingService(MlTrainingJobRepository trainingJobRepository) {
        this.trainingJobRepository = trainingJobRepository;
    }

    public MlTrainingJob createJob(MlTrainingJob job) {
        job.setStatus(MlTrainingJob.JobStatus.PENDING);
        return trainingJobRepository.save(job);
    }

    public MlTrainingJob getJob(Long id) {
        return trainingJobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Training job not found: " + id));
    }

    public MlTrainingJob updateJob(Long id, MlTrainingJob updates) {
        MlTrainingJob job = getJob(id);
        if (updates.getName() != null) job.setName(updates.getName());
        if (updates.getModelType() != null) job.setModelType(updates.getModelType());
        if (updates.getDataset() != null) job.setDataset(updates.getDataset());
        if (updates.getAlgorithm() != null) job.setAlgorithm(updates.getAlgorithm());
        if (updates.getMetrics() != null) job.setMetrics(updates.getMetrics());
        return trainingJobRepository.save(job);
    }

    public void deleteJob(Long id) {
        trainingJobRepository.deleteById(id);
    }

    public Page<MlTrainingJob> listJobs(Pageable pageable) {
        return trainingJobRepository.findAll(pageable);
    }

    public Page<MlTrainingJob> listByStatus(MlTrainingJob.JobStatus status, Pageable pageable) {
        return trainingJobRepository.findByStatus(status, pageable);
    }

    public Page<MlTrainingJob> listByModelType(MlTrainingJob.ModelType modelType, Pageable pageable) {
        return trainingJobRepository.findByModelType(modelType, pageable);
    }

    public MlTrainingJob startJob(Long id) {
        MlTrainingJob job = getJob(id);
        job.setStatus(MlTrainingJob.JobStatus.RUNNING);
        log.info("Starting training job: {} ({})", job.getName(), id);
        return trainingJobRepository.save(job);
    }

    public MlTrainingJob stopJob(Long id) {
        MlTrainingJob job = getJob(id);
        job.setStatus(MlTrainingJob.JobStatus.FAILED);
        log.info("Stopping training job: {} ({})", job.getName(), id);
        return trainingJobRepository.save(job);
    }

    public Map<String, Object> getStats() {
        List<MlTrainingJob> all = trainingJobRepository.findAll();
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", all.size());
        stats.put("pending", all.stream().filter(j -> j.getStatus() == MlTrainingJob.JobStatus.PENDING).count());
        stats.put("running", all.stream().filter(j -> j.getStatus() == MlTrainingJob.JobStatus.RUNNING).count());
        stats.put("completed", all.stream().filter(j -> j.getStatus() == MlTrainingJob.JobStatus.COMPLETED).count());
        stats.put("failed", all.stream().filter(j -> j.getStatus() == MlTrainingJob.JobStatus.FAILED).count());
        return stats;
    }
}
