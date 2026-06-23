package com.example.agriculturalsystem.scheduler;

import com.example.agriculturalsystem.entity.DataSyncLog;
import com.example.agriculturalsystem.mapper.DataSyncLogMapper;
import com.example.agriculturalsystem.service.GeeSyncService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSyncScheduler {

    private final DataSyncLogMapper syncLogMapper;
    private final GeeSyncService geeSyncService;

    @Scheduled(cron = "0 0 2 * * ?")
    public void syncNdviData() {
        DataSyncLog logEntity = new DataSyncLog();
        logEntity.setTaskName("GEE_NDVI_SYNC");
        logEntity.setStartTime(LocalDateTime.now());
        logEntity.setStatus(0);
        syncLogMapper.insert(logEntity);

        try {
            log.info("开始定时同步所有地块的NDVI数据...");
            geeSyncService.syncNdviForAllFields();
            logEntity.setStatus(1);
        } catch (Exception e) {
            log.error("定时同步NDVI数据失败", e);
            logEntity.setStatus(2);
            logEntity.setErrorMsg(e.getMessage());
        } finally {
            logEntity.setEndTime(LocalDateTime.now());
            syncLogMapper.updateById(logEntity);
        }
    }
}
