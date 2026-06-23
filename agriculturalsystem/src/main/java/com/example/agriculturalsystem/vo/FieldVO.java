package com.example.agriculturalsystem.vo;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class FieldVO {
    private Long id;
    private String fieldCode;
    private String fieldName;
    private Long userId;
    private String userName;
    private Integer cropTypeId;
    private String cropName;
    private BigDecimal area;
    private String boundary;
    private String soilType;
    private LocalDate plantingDate;
    private LocalDate expectedHarvestDate;
    private Integer status;
}