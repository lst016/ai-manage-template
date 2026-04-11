package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ab_result")
public class AbResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "experiment_id", nullable = false)
    private Long experimentId;

    @Column(name = "variant_id", nullable = false)
    private Long variantId;

    @Column(name = "sample_size", nullable = false)
    private Integer sampleSize;

    @Column(name = "conversion_rate", nullable = false)
    private Double conversionRate;

    @Column(name = "confidence_level")
    private Double confidenceLevel;

    @Column(name = "p_value")
    private Double pValue;

    @Column(name = "is_significant")
    private Boolean isSignificant;

    @Column(name = "recorded_at")
    private LocalDateTime recordedAt;

    @Column(name = "control_conversion_rate")
    private Double controlConversionRate;

    @Column(name = "treatment_conversion_rate")
    private Double treatmentConversionRate;

    @Column(name = "control_sample_size")
    private Integer controlSampleSize;

    @Column(name = "treatment_sample_size")
    private Integer treatmentSampleSize;

    @Column(name = "z_score")
    private Double zScore;

    @Column(name = "confidence_interval")
    private String confidenceInterval;

    @Column(name = "conversion_count")
    private Integer conversionCount;

    @Column(name = "absolute_lift")
    private Double absoluteLift;

    @Column(name = "relative_lift")
    private Double relativeLift;

    @PrePersist
    protected void onCreate() {
        recordedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getExperimentId() { return experimentId; }
    public void setExperimentId(Long experimentId) { this.experimentId = experimentId; }
    public Long getVariantId() { return variantId; }
    public void setVariantId(Long variantId) { this.variantId = variantId; }
    public Integer getSampleSize() { return sampleSize; }
    public void setSampleSize(Integer sampleSize) { this.sampleSize = sampleSize; }
    public Double getConversionRate() { return conversionRate; }
    public void setConversionRate(Double conversionRate) { this.conversionRate = conversionRate; }
    public Double getConfidenceLevel() { return confidenceLevel; }
    public void setConfidenceLevel(Double confidenceLevel) { this.confidenceLevel = confidenceLevel; }
    public Double getpValue() { return pValue; }
    public void setpValue(Double pValue) { this.pValue = pValue; }
    public Boolean getIsSignificant() { return isSignificant; }
    public void setIsSignificant(Boolean isSignificant) { this.isSignificant = isSignificant; }
    public LocalDateTime getRecordedAt() { return recordedAt; }
    public void setRecordedAt(LocalDateTime recordedAt) { this.recordedAt = recordedAt; }

    public Double getControlConversionRate() { return controlConversionRate; }
    public void setControlConversionRate(Double controlConversionRate) { this.controlConversionRate = controlConversionRate; }

    public Double getTreatmentConversionRate() { return treatmentConversionRate; }
    public void setTreatmentConversionRate(Double treatmentConversionRate) { this.treatmentConversionRate = treatmentConversionRate; }

    public Integer getControlSampleSize() { return controlSampleSize; }
    public void setControlSampleSize(Integer controlSampleSize) { this.controlSampleSize = controlSampleSize; }

    public Integer getTreatmentSampleSize() { return treatmentSampleSize; }
    public void setTreatmentSampleSize(Integer treatmentSampleSize) { this.treatmentSampleSize = treatmentSampleSize; }

    public Double getzScore() { return zScore; }
    public void setZScore(Double zScore) { this.zScore = zScore; }
    // Non-standard alias for compatibility with AbTestAnalyticsService
    public void setzScore(Double zScore) { this.zScore = zScore; }

    public String getConfidenceInterval() { return confidenceInterval; }
    public void setConfidenceInterval(String confidenceInterval) { this.confidenceInterval = confidenceInterval; }

    public Integer getConversionCount() { return conversionCount; }
    public void setConversionCount(Integer conversionCount) { this.conversionCount = conversionCount; }

    public Double getAbsoluteLift() { return absoluteLift; }
    public void setAbsoluteLift(Double absoluteLift) { this.absoluteLift = absoluteLift; }

    public Double getRelativeLift() { return relativeLift; }
    public void setRelativeLift(Double relativeLift) { this.relativeLift = relativeLift; }
}
