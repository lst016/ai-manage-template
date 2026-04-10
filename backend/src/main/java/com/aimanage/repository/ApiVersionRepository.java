package com.aimanage.repository;

import com.aimanage.entity.ApiVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ApiVersionRepository extends JpaRepository<ApiVersion, Long> {
    List<ApiVersion> findByApiNameOrderByVersionDesc(String apiName);
    List<ApiVersion> findByStatus(String status);
    Optional<ApiVersion> findByApiNameAndVersion(String apiName, String version);
}
