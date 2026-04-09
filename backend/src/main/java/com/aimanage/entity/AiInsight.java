package com.aimanage.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_ai_insight")
@Getter
@Setter
public class AiInsight {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "table_name", length = 100, nullable = false)
    private String tableName;

    @Column(name = "insight_type", length = 50, nullable = false)
    private String insightType;

    @Column(name = "content", columnDefinition = "TEXT")
    private String content;

    @Column(name = "data_snapshot", columnDefinition = "TEXT")
    private String dataSnapshot;

    @Column(name = "generated_at", nullable = false)
    private LocalDateTime generatedAt;

    @Column(name = "is_read")
    private Boolean isRead = false;

    @Column(name = "user_id")
    private Long userId = 0L;
}
