package com.aimanage.repository;

import com.aimanage.entity.AbExperiment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AbExperimentRepository extends JpaRepository<AbExperiment, Long> {

    List<AbExperiment> findByStatusOrderByStartDateDesc(AbExperiment.ExperimentStatus status);

    List<AbExperiment> findByStatus(AbExperiment.ExperimentStatus status);

    List<AbExperiment> findAllByOrderByStartDateDesc();
}
