package com.example.agriculturalsystem.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.example.agriculturalsystem.entity.DataSyncLog;
import com.example.agriculturalsystem.entity.Field;
import com.example.agriculturalsystem.entity.NdviRecord;
import com.example.agriculturalsystem.mapper.DataSyncLogMapper;
import com.example.agriculturalsystem.mapper.FieldMapper;
import com.example.agriculturalsystem.mapper.NdviRecordMapper;
import com.example.agriculturalsystem.service.GeeSyncService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class GeeSyncServiceImpl implements GeeSyncService {

    private final FieldMapper fieldMapper;
    private final NdviRecordMapper ndviRecordMapper;
    private final DataSyncLogMapper syncLogMapper;

    // 修改默认值为 Anaconda 的 python.exe 绝对路径
    @Value("${gee.python.path:D:\\Anaconda\\python.exe}")
    private String pythonPath;

    @Value("${gee.script.path:src/main/resources/gee/fetch_ndvi.py}")
    private String scriptPath;

    @Value("${gee.key.path:src/main/resources/gee/precision-agri-gee-a711cea9e4ee.json}")
    private String keyPath;

    @Override
    @Transactional
    public void syncNdviForAllFields() {
        DataSyncLog logEntity = new DataSyncLog();
        logEntity.setTaskName("GEE_NDVI_SYNC");
        logEntity.setStartTime(LocalDateTime.now());
        logEntity.setStatus(0);
        syncLogMapper.insert(logEntity);

        try {
            log.info("开始同步所有地块的NDVI数据...");

            // 获取所有地块
            List<Field> fields = fieldMapper.selectList(null);
            int processedFields = 0;
            int newRecords = 0;

            for (Field field : fields) {
                try {
                    syncNdviForField(field.getId());
                    processedFields++;
                    newRecords++;
                } catch (Exception e) {
                    log.error("同步地块 {} NDVI数据失败", field.getId(), e);
                }
            }

            logEntity.setStatus(1);
            logEntity.setProcessedFields(processedFields);
            logEntity.setNewRecords(newRecords);
            log.info("NDVI数据同步完成，处理了 {} 个地块，新增 {} 条记录", processedFields, newRecords);
        } catch (Exception e) {
            log.error("同步失败", e);
            logEntity.setStatus(2);
            logEntity.setErrorMsg(e.getMessage());
        } finally {
            logEntity.setEndTime(LocalDateTime.now());
            syncLogMapper.updateById(logEntity);
        }
    }

    @Override
    @Transactional
    public void syncNdviForField(Long fieldId) {
        Field field = fieldMapper.selectById(fieldId);
        if (field == null || field.getBoundary() == null || field.getBoundary().isEmpty()) {
            throw new RuntimeException("地块不存在或没有边界数据");
        }

        double[] center = extractCenterFromBoundary(field.getBoundary());

        LocalDate endDate = LocalDate.now().plusDays(1);
        LocalDate startDate = endDate.minusDays(60);

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        String startDateStr = startDate.format(formatter);
        String endDateStr = endDate.format(formatter);

        log.info("执行GEE命令: {} {} {} {} {}", pythonPath, scriptPath, keyPath, center[1], center[0]);

        ProcessBuilder processBuilder = new ProcessBuilder(
                pythonPath,
                scriptPath,
                keyPath,
                String.valueOf(center[1]),
                String.valueOf(center[0]),
                startDateStr,
                endDateStr
        );

        processBuilder.redirectErrorStream(true);

        int recordCount = 0;

        try {
            Process process = processBuilder.start();

            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
            String line;
            boolean isFirstLine = true;

            while ((line = reader.readLine()) != null) {
                if (isFirstLine) {
                    isFirstLine = false;
                    continue; // 跳过CSV头部
                }

                String[] parts = line.split(",");
                if (parts.length >= 2) {
                    String dateStr = parts[0].trim();
                    String ndviStr = parts[1].trim();

                    try {
                        LocalDate date = LocalDate.parse(dateStr, formatter);
                        BigDecimal ndviValue = new BigDecimal(ndviStr);

                        LambdaQueryWrapper<NdviRecord> queryWrapper = new LambdaQueryWrapper<>();
                        queryWrapper.eq(NdviRecord::getFieldId, fieldId)
                                .eq(NdviRecord::getRecordDate, date);

                        NdviRecord existingRecord = ndviRecordMapper.selectOne(queryWrapper);

                        if (existingRecord == null) {
                            NdviRecord record = new NdviRecord();
                            record.setFieldId(fieldId);
                            record.setRecordDate(date);
                            record.setNdviValue(ndviValue);

                            ndviRecordMapper.insert(record);
                            recordCount++;

                            log.info("保存NDVI数据：地块={}, 日期={}, 值={}", fieldId, dateStr, ndviStr);
                        } else {
                            log.debug("地块={}, 日期={} 的NDVI数据已存在，跳过", fieldId, dateStr);
                        }

                    } catch (Exception e) {
                        log.warn("解析NDVI数据失败: {}", line, e);
                    }
                }
            }

            int exitCode = process.waitFor();
            if (exitCode != 0) {
                throw new RuntimeException("Python脚本执行失败，退出码: " + exitCode);
            }

            log.info("地块 {} NDVI数据同步成功，共获取 {} 条记录", fieldId, recordCount);

        } catch (Exception e) {
            log.error("调用GEE API失败", e);
            throw new RuntimeException("GEE API调用失败: " + e.getMessage(), e);
        }
    }

    /**
     * 从GeoJSON边界中提取中心点坐标
     */
    private double[] extractCenterFromBoundary(String boundaryJson) {
        try {
            // 简单的JSON解析，提取第一个坐标作为中心点
            String coordPattern = "\\[(\\d+\\.?\\d*),\\s*(\\d+\\.?\\d*)\\]";
            java.util.regex.Pattern pattern = java.util.regex.Pattern.compile(coordPattern);
            java.util.regex.Matcher matcher = pattern.matcher(boundaryJson);

            double sumLon = 0;
            double sumLat = 0;
            int count = 0;

            while (matcher.find()) {
                sumLon += Double.parseDouble(matcher.group(1));
                sumLat += Double.parseDouble(matcher.group(2));
                count++;
            }

            if (count > 0) {
                return new double[]{sumLon / count, sumLat / count};
            }

            // 如果解析失败，返回默认值（上海）
            return new double[]{121.4737, 31.2304};

        } catch (Exception e) {
            log.error("解析边界数据失败，使用默认坐标", e);
            return new double[]{121.4737, 31.2304};
        }
    }
}