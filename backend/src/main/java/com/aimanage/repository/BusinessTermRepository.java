package com.aimanage.repository;

import com.aimanage.entity.BusinessTerm;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface BusinessTermRepository extends JpaRepository<BusinessTerm, Long> {
    Optional<BusinessTerm> findByTermKey(String termKey);
    List<BusinessTerm> findByCategory(String category);
    List<BusinessTerm> findByStatus(String status);
    List<BusinessTerm> findByTermNameContaining(String keyword);
}
