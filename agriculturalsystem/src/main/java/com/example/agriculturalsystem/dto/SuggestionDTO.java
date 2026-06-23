package com.example.agriculturalsystem.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class SuggestionDTO {
    private Long id;
    private Long fieldId;
    private String fieldName;
    private LocalDate suggestionDate;
    private Integer suggestionType;
    private String content;
    private BigDecimal quantity;
    private String unit;
    private String reason;
    private Integer status;

    public String getSuggestionTypeName() {
        if (suggestionType == null) return "未知";
        switch (suggestionType) {
            case 1: return "灌溉";
            case 2: return "施肥";
            case 3: return "施药";
            case 4: return "收割";
            default: return "其他";
        }
    }

    public String getStatusName() {
        if (status == null) return "未知";
        switch (status) {
            case 0: return "待审核";
            case 1: return "已推送";
            case 2: return "已执行";
            default: return "未知";
        }
    }
}