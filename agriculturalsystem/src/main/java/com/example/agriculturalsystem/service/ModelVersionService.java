package com.example.agriculturalsystem.service;

import com.example.agriculturalsystem.entity.ModelVersion;

import java.util.List;

public interface ModelVersionService {
    List<ModelVersion> getAllModels();
    ModelVersion getActiveModel();
    ModelVersion getById(Integer id);
    boolean activateModel(Integer id);
    ModelVersion uploadModel(String modelName, String version, String filePath, java.math.BigDecimal accuracy, Long uploaderId);
    void initModelsFromDirectory();
}
