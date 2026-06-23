package com.example.agriculturalsystem.dto;

import lombok.Data;

@Data
public class ThresholdConfigDTO {
    private String irrigationThreshold;
    private String fertilizationLow;
    private String fertilizationHigh;
}