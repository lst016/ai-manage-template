package com.aimanage.service;

import com.aimanage.entity.BillingInvoice;
import com.aimanage.entity.BillingPayment;
import com.aimanage.entity.BillingPlan;
import com.aimanage.entity.enums.InvoiceStatus;
import com.aimanage.entity.enums.PaymentMethod;
import com.aimanage.entity.enums.PaymentStatus;
import com.aimanage.repository.BillingInvoiceRepository;
import com.aimanage.repository.BillingPaymentRepository;
import com.aimanage.repository.BillingPlanRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class BillingService {
    
    @Autowired
    private BillingPlanRepository billingPlanRepository;
    
    @Autowired
    private BillingInvoiceRepository billingInvoiceRepository;
    
    @Autowired
    private BillingPaymentRepository billingPaymentRepository;
    
    private static final BigDecimal TAX_RATE = new BigDecimal("0.06");
    
    // ==================== Plan Operations ====================
    
    public BillingPlan createPlan(BillingPlan plan) {
        plan.setCreatedAt(LocalDateTime.now());
        plan.setUpdatedAt(LocalDateTime.now());
        if (plan.getIsActive() == null) {
            plan.setIsActive(true);
        }
        return billingPlanRepository.save(plan);
    }
    
    public Optional<BillingPlan> updatePlan(Long id, BillingPlan plan) {
        return billingPlanRepository.findById(id).map(existing -> {
            existing.setName(plan.getName());
            existing.setDescription(plan.getDescription());
            existing.setPrice(plan.getPrice());
            existing.setBillingCycle(plan.getBillingCycle());
            existing.setFeatures(plan.getFeatures());
            existing.setMaxUsers(plan.getMaxUsers());
            existing.setMaxStorage(plan.getMaxStorage());
            existing.setMaxApiCalls(plan.getMaxApiCalls());
            existing.setIsActive(plan.getIsActive());
            existing.setUpdatedAt(LocalDateTime.now());
            return billingPlanRepository.save(existing);
        });
    }
    
    @Transactional
    public boolean deletePlan(Long id) {
        if (billingPlanRepository.existsById(id)) {
            billingPlanRepository.deleteById(id);
            return true;
        }
        return false;
    }
    
    public List<BillingPlan> getPlans() {
        return billingPlanRepository.findAll();
    }
    
    public List<BillingPlan> getActivePlans() {
        return billingPlanRepository.findByIsActive(true);
    }
    
    public Optional<BillingPlan> getPlanById(Long id) {
        return billingPlanRepository.findById(id);
    }
    
    // ==================== Invoice Operations ====================
    
    public BillingInvoice createInvoice(BillingInvoice invoice) {
        invoice.setInvoiceNumber(generateInvoiceNumber());
        invoice.setStatus(InvoiceStatus.PENDING);
        invoice.setCreatedAt(LocalDateTime.now());
        
        // Calculate tax if not set
        if (invoice.getTaxAmount() == null && invoice.getAmount() != null) {
            invoice.setTaxAmount(invoice.getAmount().multiply(TAX_RATE));
        }
        
        // Calculate total
        if (invoice.getTotalAmount() == null && invoice.getAmount() != null) {
            BigDecimal tax = invoice.getTaxAmount() != null ? invoice.getTaxAmount() : BigDecimal.ZERO;
            invoice.setTotalAmount(invoice.getAmount().add(tax));
        }
        
        // Set default due date (30 days from now)
        if (invoice.getDueDate() == null) {
            invoice.setDueDate(LocalDateTime.now().plusDays(30));
        }
        
        return billingInvoiceRepository.save(invoice);
    }
    
    @Transactional
    public Optional<BillingInvoice> payInvoice(Long id, PaymentMethod paymentMethod, String paymentReference) {
        return billingInvoiceRepository.findById(id).map(invoice -> {
            invoice.setStatus(InvoiceStatus.PAID);
            invoice.setPaidAt(LocalDateTime.now());
            invoice.setPaymentMethod(paymentMethod);
            invoice.setPaymentReference(paymentReference);
            return billingInvoiceRepository.save(invoice);
        });
    }
    
    public List<BillingInvoice> getInvoices() {
        return billingInvoiceRepository.findAll();
    }
    
    public List<BillingInvoice> getInvoicesByTenant(Long tenantId) {
        return billingInvoiceRepository.findByTenantId(tenantId);
    }
    
    public List<BillingInvoice> getInvoicesByStatus(InvoiceStatus status) {
        return billingInvoiceRepository.findByStatus(status);
    }
    
    public List<BillingInvoice> getOverdueInvoices() {
        return billingInvoiceRepository.findByDueDateBefore(LocalDateTime.now());
    }
    
    public Optional<BillingInvoice> getInvoiceById(Long id) {
        return billingInvoiceRepository.findById(id);
    }
    
    // ==================== Payment Operations ====================
    
    @Transactional
    public BillingPayment recordPayment(BillingPayment payment) {
        payment.setTransactionId(generateTransactionId());
        payment.setPaymentDate(LocalDateTime.now());
        payment.setCreatedAt(LocalDateTime.now());
        
        if (payment.getPaymentStatus() == null) {
            payment.setPaymentStatus(PaymentStatus.SUCCESS);
        }
        
        return billingPaymentRepository.save(payment);
    }
    
    public List<BillingPayment> getPayments() {
        return billingPaymentRepository.findAll();
    }
    
    public List<BillingPayment> getPaymentsByTenant(Long tenantId) {
        return billingPaymentRepository.findByTenantId(tenantId);
    }
    
    public List<BillingPayment> getPaymentsByInvoice(Long invoiceId) {
        return billingPaymentRepository.findByInvoiceId(invoiceId);
    }
    
    public Optional<BillingPayment> getPaymentByTransactionId(String transactionId) {
        return billingPaymentRepository.findByTransactionId(transactionId);
    }
    
    // ==================== Usage Calculation ====================
    
    public Map<String, Object> calculateUsage(Long tenantId) {
        // Placeholder for usage calculation logic
        // In a real implementation, this would query actual usage metrics
        return Map.of(
            "tenantId", tenantId,
            "currentUsers", 0,
            "currentStorage", 0L,
            "currentApiCalls", 0L,
            "calculatedAt", LocalDateTime.now().toString()
        );
    }
    
    // ==================== Helper Methods ====================
    
    private String generateInvoiceNumber() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String random = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return "INV-" + timestamp + "-" + random;
    }
    
    private String generateTransactionId() {
        return "TXN-" + UUID.randomUUID().toString().replace("-", "").toUpperCase();
    }
}
