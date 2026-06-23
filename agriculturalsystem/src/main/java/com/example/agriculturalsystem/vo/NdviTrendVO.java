package com.example.agriculturalsystem.vo;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
public class NdviTrendVO {
    private List<String> dates;
    private Map<String, List<BigDecimal>> fieldSeries;
    private Map<String, String> fieldNames;
}