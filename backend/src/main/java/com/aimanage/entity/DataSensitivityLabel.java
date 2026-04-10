package com.aimanage.entity;

import lombok.Data;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_data_sensitivity_label")
@Data
public class DataSensitivityLabel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "label_name", nullable = false)
    private String labelName;
    
    @Column(name = "label_color")
    private String labelColor; // hex color
    
    @Column(name = "description")
    private String description;
    
    @Column(name = "sort_order")
    private Integer sortOrder;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    public DataSensitivityLabel() {}
    
    public DataSensitivityLabel(String labelName, String labelColor, String description, Integer sortOrder) {
        this.labelName = labelName;
        this.labelColor = labelColor;
        this.description = description;
        this.sortOrder = sortOrder;
        this.createdAt = LocalDateTime.now();
    }
}
