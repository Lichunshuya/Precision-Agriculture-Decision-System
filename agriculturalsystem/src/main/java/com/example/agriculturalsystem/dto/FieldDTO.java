package com.example.agriculturalsystem.dto;

import lombok.Data;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class FieldDTO {
    private Long id;
    @NotBlank(message = "地块编码不能为空")
    private String fieldCode;
    @NotBlank(message = "地块名称不能为空")
    private String fieldName;
    private Long userId;
    private Integer cropTypeId;
    private BigDecimal area;
    @NotBlank(message = "边界不能为空")
    private String boundary;
    private String soilType;
    private LocalDate plantingDate;
    private LocalDate expectedHarvestDate;
    private Integer status;
}