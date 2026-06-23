package com.example.agriculturalsystem.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.example.agriculturalsystem.dto.StatisticsDTO;
import com.example.agriculturalsystem.entity.Field;
import com.example.agriculturalsystem.mapper.FieldMapper;
import com.example.agriculturalsystem.security.SecurityUtils;
import com.example.agriculturalsystem.service.StatisticsService;
import com.example.agriculturalsystem.service.WeatherService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class StatisticsServiceImpl implements StatisticsService {

    private final JdbcTemplate jdbcTemplate;
    private final SecurityUtils securityUtils;
    private final WeatherService weatherService;
    private final FieldMapper fieldMapper;

    @Override
    public StatisticsDTO getUserStatistics() {
        Long userId = securityUtils.getCurrentUserId();
        boolean isAdmin = securityUtils.isAdmin();

        String userCondition;
        if (isAdmin) {
            userCondition = "";
        } else {
            userCondition = " AND f.user_id = " + userId;
        }

        StatisticsDTO dto = new StatisticsDTO();

        // 1. 用户总数（管理员专用，普通农户返回 0 或不展示）
        try {
            if (isAdmin) {
                String userCountSql = "SELECT COUNT(*) FROM sys_user";
                Integer totalUsers = jdbcTemplate.queryForObject(userCountSql, Integer.class);
                dto.setTotalUsers(totalUsers != null ? totalUsers : 0);
            } else {
                dto.setTotalUsers(0);
            }
        } catch (Exception e) {
            log.error("查询用户总数失败", e);
            dto.setTotalUsers(0);
        }

        // 2. 地块总数
        try {
            String totalSql = "SELECT COUNT(*) FROM field f WHERE 1=1" + userCondition;
            Integer total = jdbcTemplate.queryForObject(totalSql, Integer.class);
            dto.setTotalFields(total != null ? total : 0);
        } catch (Exception e) {
            log.error("查询地块总数失败", e);
            dto.setTotalFields(0);
        }

        // 3. 平均 NDVI
        try {
            String avgSql = "SELECT COALESCE(AVG(n.ndvi_value), 0) FROM ndvi_record n " +
                    "INNER JOIN field f ON n.field_id = f.id " +
                    "WHERE n.record_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)" + userCondition;
            BigDecimal avg = jdbcTemplate.queryForObject(avgSql, BigDecimal.class);
            dto.setAvgNdvi(avg != null ? avg : BigDecimal.ZERO);
        } catch (Exception e) {
            log.error("查询平均NDVI失败", e);
            dto.setAvgNdvi(BigDecimal.ZERO);
        }

        // 4. 作物分布
        try {
            String cropSql = "SELECT COALESCE(ct.crop_name, '未知') as name, COUNT(f.id) as value " +
                    "FROM field f LEFT JOIN crop_type ct ON f.crop_type_id = ct.id " +
                    "WHERE 1=1" + userCondition + " GROUP BY ct.crop_name";
            List<Map<String, Object>> cropRows = jdbcTemplate.queryForList(cropSql);
            Map<String, Long> cropDist = new HashMap<>();
            for (Map<String, Object> row : cropRows) {
                String name = (String) row.get("name");
                Long value = ((Number) row.get("value")).longValue();
                cropDist.put(name, value);
            }
            dto.setCropDistribution(cropDist);
        } catch (Exception e) {
            log.error("查询作物分布失败", e);
            dto.setCropDistribution(new HashMap<>());
        }

        // 5. 建议状态统计
        try {
            String sugSql = "SELECT CASE s.status " +
                    "WHEN 0 THEN '待审核' WHEN 1 THEN '已推送' WHEN 2 THEN '已执行' ELSE '其他' END as name, " +
                    "COUNT(s.id) as value " +
                    "FROM suggestion s INNER JOIN field f ON s.field_id = f.id " +
                    "WHERE 1=1" + userCondition + " GROUP BY s.status";
            List<Map<String, Object>> sugRows = jdbcTemplate.queryForList(sugSql);
            Map<String, Long> statusStats = new HashMap<>();
            for (Map<String, Object> row : sugRows) {
                String name = (String) row.get("name");
                Long value = ((Number) row.get("value")).longValue();
                statusStats.put(name, value);
            }
            dto.setSuggestionStatusStats(statusStats);
        } catch (Exception e) {
            log.error("查询建议状态统计失败", e);
            dto.setSuggestionStatusStats(new HashMap<>());
        }

        // 6. 平均土壤湿度
        try {
            String avgMoistureSql = "SELECT COALESCE(AVG(sr.soil_moisture_10cm), 0) FROM soil_record sr " +
                    "INNER JOIN field f ON sr.field_id = f.id " +
                    "WHERE sr.record_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)" + userCondition;
            BigDecimal avgMoisture = jdbcTemplate.queryForObject(avgMoistureSql, BigDecimal.class);
            dto.setAvgSoilMoisture(avgMoisture != null ? avgMoisture : BigDecimal.ZERO);
        } catch (Exception e) {
            log.error("查询平均土壤湿度失败", e);
            dto.setAvgSoilMoisture(BigDecimal.ZERO);
        }

        // 7. 平均土壤湿度(30cm深度)
        try {
            String avgMoisture30Sql = "SELECT COALESCE(AVG(sr.soil_moisture_30cm), 0) FROM soil_record sr " +
                    "INNER JOIN field f ON sr.field_id = f.id " +
                    "WHERE sr.record_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)" + userCondition;
            BigDecimal avgMoisture30 = jdbcTemplate.queryForObject(avgMoisture30Sql, BigDecimal.class);
            dto.setAvgSoilMoisture30cm(avgMoisture30 != null ? avgMoisture30 : BigDecimal.ZERO);
        } catch (Exception e) {
            log.error("查询平均土壤湿度(30cm)失败", e);
            dto.setAvgSoilMoisture30cm(BigDecimal.ZERO);
        }

        // 8. 预测降雨量（使用用户地块的实际坐标）
        try {
            List<Field> userFields = getUserFields(userId, isAdmin);
            double totalPrecipitation;
            
            if (userFields.isEmpty()) {
                log.warn("用户没有地块，使用默认坐标（上海）");
                totalPrecipitation = weatherService.getTotalPrecipitation(31.2304, 121.4737, 7);
            } else {
                List<double[]> coordinates = new ArrayList<>();
                for (Field field : userFields) {
                    double[] center = extractCenterFromBoundary(field.getBoundary());
                    coordinates.add(new double[]{center[1], center[0]});
                    log.info("地块 {} 的中心坐标: lat={}, lon={}", field.getId(), center[1], center[0]);
                }
                totalPrecipitation = weatherService.getTotalPrecipitationForMultipleLocations(coordinates, 7);
            }
            
            log.info("获取预测降雨量 - API返回: {} mm", totalPrecipitation);
            dto.setPredictedRainfall(BigDecimal.valueOf(totalPrecipitation));
        } catch (Exception e) {
            log.error("获取预测降雨量失败", e);
            dto.setPredictedRainfall(BigDecimal.ZERO);
        }

        // 9. 建议总数
        try {
            String totalSugSql = "SELECT COUNT(*) FROM suggestion s INNER JOIN field f ON s.field_id = f.id WHERE 1=1" + userCondition;
            Integer totalSug = jdbcTemplate.queryForObject(totalSugSql, Integer.class);
            dto.setTotalSuggestions(totalSug != null ? totalSug : 0);
        } catch (Exception e) {
            log.error("查询建议总数失败", e);
            dto.setTotalSuggestions(0);
        }

        // 10. 未读建议数（status = 1 表示已推送未读）
        try {
            String unreadSugSql = "SELECT COUNT(*) FROM suggestion s INNER JOIN field f ON s.field_id = f.id WHERE s.status = 1" + userCondition;
            Integer unreadSug = jdbcTemplate.queryForObject(unreadSugSql, Integer.class);
            dto.setUnreadSuggestions(unreadSug != null ? unreadSug : 0);
        } catch (Exception e) {
            log.error("查询未读建议数失败", e);
            dto.setUnreadSuggestions(0);
        }

        // 11. 预警地块数（NDVI低于0.3的地块）
        try {
            String warningSql = "SELECT COUNT(DISTINCT n.field_id) FROM ndvi_record n " +
                    "INNER JOIN field f ON n.field_id = f.id " +
                    "WHERE n.ndvi_value < 0.3 AND n.record_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)" + userCondition;
            Integer warning = jdbcTemplate.queryForObject(warningSql, Integer.class);
            dto.setWarningFields(warning != null ? warning : 0);
        } catch (Exception e) {
            log.error("查询预警地块数失败", e);
            dto.setWarningFields(0);
        }

        return dto;
    }

    private List<Field> getUserFields(Long userId, boolean isAdmin) {
        LambdaQueryWrapper<Field> queryWrapper = new LambdaQueryWrapper<>();
        if (!isAdmin) {
            queryWrapper.eq(Field::getUserId, userId);
        }
        return fieldMapper.selectList(queryWrapper);
    }

    private double[] extractCenterFromBoundary(String boundaryJson) {
        try {
            if (boundaryJson == null || boundaryJson.isEmpty()) {
                return new double[]{121.4737, 31.2304};
            }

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

            return new double[]{121.4737, 31.2304};
        } catch (Exception e) {
            log.error("解析边界数据失败，使用默认坐标", e);
            return new double[]{121.4737, 31.2304};
        }
    }
}