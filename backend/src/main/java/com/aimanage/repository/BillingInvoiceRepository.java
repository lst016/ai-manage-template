package com.aimanage.repository;

import com.aimanage.entity.BillingInvoice;
import com.aimanage.entity.enums.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BillingInvoiceRepository extends JpaRepository<BillingInvoice, Long> {
    List<BillingInvoice> findByTenantId(Long tenantId);
    List<BillingInvoice> findByStatus(InvoiceStatus status);
    List<BillingInvoice> findByDueDateBefore(LocalDateTime date);
    List<BillingInvoice> findByTenantIdAndStatus(Long tenantId, InvoiceStatus status);
}
