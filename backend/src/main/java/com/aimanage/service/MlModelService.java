package com.aimanage.service;

import com.aimanage.entity.MlModel;
import com.aimanage.repository.MlModelRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.util.List;

@Slf4j
@Service
public class MlModelService {

    private final MlModelRepository modelRepository;

    public MlModelService(MlModelRepository modelRepository) {
        this.modelRepository = modelRepository;
    }

    public MlModel createModel(MlModel model) {
        model.setStatus(MlModel.ModelStatus.ACTIVE);
        return modelRepository.save(model);
    }

    public MlModel getModel(Long id) {
        return modelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Model not found: " + id));
    }

    public MlModel updateModel(Long id, MlModel updates) {
        MlModel model = getModel(id);
        if (updates.getName() != null) model.setName(updates.getName());
        if (updates.getVersion() != null) model.setVersion(updates.getVersion());
        if (updates.getModelType() != null) model.setModelType(updates.getModelType());
        if (updates.getArtifactPath() != null) model.setArtifactPath(updates.getArtifactPath());
        if (updates.getMetrics() != null) model.setMetrics(updates.getMetrics());
        if (updates.getDescription() != null) model.setDescription(updates.getDescription());
        return modelRepository.save(model);
    }

    public void deleteModel(Long id) {
        modelRepository.deleteById(id);
    }

    public Page<MlModel> listModels(Pageable pageable) {
        return modelRepository.findAll(pageable);
    }

    public List<MlModel> listByJobId(Long jobId) {
        return modelRepository.findByJobId(jobId);
    }

    public List<MlModel> listByModelType(String modelType) {
        return modelRepository.findByModelType(modelType);
    }

    public List<MlModel> listByStatus(MlModel.ModelStatus status) {
        return modelRepository.findByStatus(status);
    }

    public MlModel compareModels(List<Long> modelIds) {
        log.info("Comparing models: {}", modelIds);
        if (modelIds == null || modelIds.isEmpty()) {
            throw new RuntimeException("No models provided for comparison");
        }
        return getModel(modelIds.get(0));
    }
}
