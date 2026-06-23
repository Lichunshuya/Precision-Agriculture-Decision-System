package com.example.agriculturalsystem.service;

import com.example.agriculturalsystem.entity.Field;
import com.example.agriculturalsystem.service.impl.OrtInferenceServiceImpl;

public interface ModelInferenceService {
    String classifyField(Field field, String imagePath);
    OrtInferenceServiceImpl.ClassificationResult classifyFieldWithDetails(Field field, String imagePath);
    double predictNdvi(Field field);
}
