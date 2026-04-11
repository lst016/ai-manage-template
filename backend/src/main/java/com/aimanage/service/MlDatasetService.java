package com.aimanage.service;

import com.aimanage.entity.MlDataset;
import com.aimanage.repository.MlDatasetRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class MlDatasetService {

    private final MlDatasetRepository datasetRepository;

    public MlDatasetService(MlDatasetRepository datasetRepository) {
        this.datasetRepository = datasetRepository;
    }

    public MlDataset createDataset(MlDataset dataset) {
        return datasetRepository.save(dataset);
    }

    public MlDataset getDataset(Long id) {
        return datasetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Dataset not found: " + id));
    }

    public MlDataset updateDataset(Long id, MlDataset updates) {
        MlDataset dataset = getDataset(id);
        if (updates.getName() != null) dataset.setName(updates.getName());
        if (updates.getDescription() != null) dataset.setDescription(updates.getDescription());
        if (updates.getSchema() != null) dataset.setSchema(updates.getSchema());
        if (updates.getDataPath() != null) dataset.setDataPath(updates.getDataPath());
        if (updates.getRowCount() != null) dataset.setRowCount(updates.getRowCount());
        return datasetRepository.save(dataset);
    }

    public void deleteDataset(Long id) {
        datasetRepository.deleteById(id);
    }

    public Page<MlDataset> listDatasets(Pageable pageable) {
        return datasetRepository.findAll(pageable);
    }

    public Page<MlDataset> searchByName(String name, Pageable pageable) {
        return datasetRepository.findByNameContaining(name, pageable);
    }
}
