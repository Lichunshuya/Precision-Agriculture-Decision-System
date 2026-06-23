package com.example.agriculturalsystem.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class NdviSeriesDTO {
    private Long fieldId;
    private String fieldName;
    private List<NdviPoint> series;

    @Data
    public static class NdviPoint {
        private LocalDate date;
        private BigDecimal value;
    }
}