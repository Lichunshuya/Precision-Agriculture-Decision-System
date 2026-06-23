package com.example.agriculturalsystem.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.util.Map;

@Data
public class StatisticsDTO {
    private Integer totalFields;
    private Integer totalUsers;
    private BigDecimal avgNdvi;
    private BigDecimal avgSoilMoisture;
    private BigDecimal avgSoilMoisture30cm;
    private BigDecimal predictedRainfall;
    private Integer totalSuggestions;
    private Integer unreadSuggestions;
    private Integer warningFields;
    private Map<String, Long> cropDistribution;
    private Map<String, Long> suggestionStatusStats;
}