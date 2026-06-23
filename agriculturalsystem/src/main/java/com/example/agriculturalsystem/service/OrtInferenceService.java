package com.example.agriculturalsystem.service;

import com.example.agriculturalsystem.entity.ModelVersion;
import com.example.agriculturalsystem.service.impl.OrtInferenceServiceImpl;

import java.awt.image.BufferedImage;
import java.util.List;

public interface OrtInferenceService {
    String classify(BufferedImage image);
    float[] predict(BufferedImage image);
    OrtInferenceServiceImpl.ClassificationResult classifyWithDetails(BufferedImage image);
    OrtInferenceServiceImpl.ModelMetadata getModelMetadata();
    boolean switchModel(String filePath);
    OrtInferenceServiceImpl.ModelCompareResult compareModels(BufferedImage image, List<ModelVersion> models);
}
