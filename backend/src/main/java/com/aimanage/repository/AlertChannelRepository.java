package com.aimanage.repository;

import com.aimanage.entity.AlertChannel;
import com.aimanage.entity.enums.ChannelType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AlertChannelRepository extends JpaRepository<AlertChannel, Long> {
    List<AlertChannel> findByEnabledTrue();
    List<AlertChannel> findByChannelType(ChannelType channelType);
    Optional<AlertChannel> findByName(String name);
}
