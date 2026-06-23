package com.example.agriculturalsystem.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.example.agriculturalsystem.entity.ModelVersion;
import com.example.agriculturalsystem.mapper.ModelVersionMapper;
import com.example.agriculturalsystem.service.ModelVersionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.File;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ModelVersionServiceImpl implements ModelVersionService {

    private final ModelVersionMapper modelVersionMapper;
    private final OrtInferenceServiceImpl ortInferenceService;

    @Override
    public List<ModelVersion> getAllModels() {
        return modelVersionMapper.selectList(
                new LambdaQueryWrapper<ModelVersion>().orderByDesc(ModelVersion::getUploadTime));
    }

    @Override
    public ModelVersion getActiveModel() {
        return modelVersionMapper.selectOne(
                new LambdaQueryWrapper<ModelVersion>().eq(ModelVersion::getIsActive, 1).last("LIMIT 1"));
    }

    @Override
    public ModelVersion getById(Integer id) {
        return modelVersionMapper.selectById(id);
    }

    @Override
    @Transactional
    public boolean activateModel(Integer id) {
        ModelVersion model = modelVersionMapper.selectById(id);
        if (model == null || model.getFilePath() == null) {
            log.warn("模型不存在或路径为空, id={}", id);
            return false;
        }

        LambdaUpdateWrapper<ModelVersion> deactivateAll = new LambdaUpdateWrapper<>();
        deactivateAll.set(ModelVersion::getIsActive, 0);
        modelVersionMapper.update(null, deactivateAll);

        model.setIsActive(1);
        modelVersionMapper.updateById(model);

        try {
            boolean reloaded = ortInferenceService.switchModel(model.getFilePath());
            if (!reloaded) {
                throw new RuntimeException("模型文件加载失败，无法切换: " + model.getFilePath());
            }
            log.info("模型切换成功: {} v{} (路径: {})", model.getModelName(), model.getVersion(), model.getFilePath());
            return true;
        } catch (Exception e) {
            log.error("模型切换失败，回滚事务: {}", e.getMessage());
            throw new RuntimeException("模型切换失败: " + e.getMessage());
        }
    }

    @Override
    public ModelVersion uploadModel(String modelName, String version, String filePath, BigDecimal accuracy, Long uploaderId) {
        ModelVersion model = new ModelVersion();
        model.setModelName(modelName);
        model.setVersion(version);
        model.setFilePath(filePath);
        model.setAccuracy(accuracy);
        model.setIsActive(0);
        model.setUploadTime(LocalDateTime.now());
        model.setUploaderId(uploaderId);
        modelVersionMapper.insert(model);
        log.info("模型版本记录已创建: {} v{} (路径: {})", modelName, version, filePath);
        return model;
    }

    @Override
    public void initModelsFromDirectory() {
        try {
            ClassPathResource modelsDir = new ClassPathResource("models/");
            if (modelsDir.getFile() == null || !modelsDir.getFile().isDirectory()) {
                log.warn("models目录不存在，跳过模型初始化");
                return;
            }

            List<ModelVersion> allExisting = modelVersionMapper.selectList(null);
            for (ModelVersion mv : allExisting) {
                if (mv.getFilePath() != null && !mv.getFilePath().startsWith("models/")) {
                    String corrected = "models/" + mv.getFilePath();
                    mv.setFilePath(corrected);
                    modelVersionMapper.updateById(mv);
                    log.info("已修正模型路径: {} -> {}", mv.getModelName(), corrected);
                }
            }

            File[] modelFiles = modelsDir.getFile().listFiles((dir, name) -> name.endsWith(".onnx"));
            if (modelFiles == null || modelFiles.length == 0) {
                log.warn("models目录下没有.onnx文件，跳过模型初始化");
                return;
            }

            boolean hasActive = getActiveModel() != null;

            for (File modelFile : modelFiles) {
                String fileName = modelFile.getName();
                String filePath = "models/" + fileName;

                if (!fileName.endsWith("_eurosat.onnx")) continue;

                long existing = modelVersionMapper.selectCount(
                        new LambdaQueryWrapper<ModelVersion>().eq(ModelVersion::getFilePath, filePath));
                if (existing > 0) {
                    log.debug("模型已注册，跳过: {}", fileName);
                    continue;
                }

                String modelName;
                String version;
                BigDecimal accuracy;

                if (fileName.startsWith("baseline")) {
                    modelName = "ResNet18 Baseline";
                    version = "1.1.0";
                    accuracy = new BigDecimal("0.9791");
                } else if (fileName.startsWith("se")) {
                    modelName = "ResNet18 + SE";
                    version = "1.1.0";
                    accuracy = new BigDecimal("0.9794");
                } else if (fileName.startsWith("cbam")) {
                    modelName = "ResNet18 + CBAM";
                    version = "1.1.0";
                    accuracy = new BigDecimal("0.9807");
                } else if (fileName.startsWith("eurosat_resnet18")) {
                    modelName = "ResNet18 Baseline";
                    version = "0.9.0";
                    accuracy = new BigDecimal("0.9000");
                } else {
                    modelName = fileName.replace("_eurosat.onnx", "").replace("_", " ");
                    version = "1.0.0";
                    accuracy = null;
                }

                boolean activate = !hasActive;
                int isActive = activate ? 1 : 0;

                ModelVersion mv = new ModelVersion();
                mv.setModelName(modelName);
                mv.setVersion(version);
                mv.setFilePath(filePath);
                mv.setAccuracy(accuracy);
                mv.setIsActive(isActive);
                mv.setUploadTime(LocalDateTime.now());
                mv.setUploaderId(0L);
                modelVersionMapper.insert(mv);
                log.info("模型已注册: {} v{} (路径: {}, 准确率: {}, 激活: {})",
                        modelName, version, filePath, accuracy, activate);

                if (activate) {
                    hasActive = true;
                }
            }

            log.info("模型初始化完成，共注册 {} 个模型", modelFiles.length);
        } catch (Exception e) {
            log.warn("模型自动初始化失败 (首次运行无模型时属于正常情况): {}", e.getMessage());
        }
    }
}
