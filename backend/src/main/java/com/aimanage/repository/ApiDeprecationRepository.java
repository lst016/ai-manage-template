package com.aimanage.repository;

import com.aimanage.entity.ApiDeprecation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ApiDeprecationRepository extends JpaRepository<ApiDeprecation, Long> {
    List<ApiDeprecation> findBySunsetDateBefore(LocalDate date);
    Optional<ApiDeprecation> findByApiPath(String apiPath);
}
