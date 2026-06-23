package com.example.agriculturalsystem.mapper;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.math.BigDecimal;
import java.util.Map;

@Mapper
public interface StatisticsMapper {
    BigDecimal getAvgNdvi(@Param("userId") Long userId);
    Map<String, Long> getCropDistribution(@Param("userId") Long userId);
    Map<String, Long> getSuggestionStatusStats(@Param("userId") Long userId);
    Integer getTotalFields(@Param("userId") Long userId);
}