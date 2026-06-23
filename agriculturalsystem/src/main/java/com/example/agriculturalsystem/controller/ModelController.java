package com.example.agriculturalsystem.controller;

import com.example.agriculturalsystem.entity.Field;
import com.example.agriculturalsystem.entity.ModelVersion;
import com.example.agriculturalsystem.mapper.FieldMapper;
import com.example.agriculturalsystem.service.CropTypeService;
import com.example.agriculturalsystem.service.ModelVersionService;
import com.example.agriculturalsystem.service.OrtInferenceService;
import com.example.agriculturalsystem.service.impl.OrtInferenceServiceImpl;
import com.example.agriculturalsystem.utils.Result;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Api(tags = "模型推理")
@RestController
@RequestMapping("/api/model")
@RequiredArgsConstructor
public class ModelController {

    private final OrtInferenceService ortInferenceService;
    private final FieldMapper fieldMapper;
    private final CropTypeService cropTypeService;
    private final ModelVersionService modelVersionService;

    @PostMapping("/classify")
    @ApiOperation("上传遥感影像切片进行分类")
    public Result<Map<String, Object>> classify(@RequestParam("file") MultipartFile file) {
        try {
            BufferedImage image = ImageIO.read(file.getInputStream());
            if (image == null) {
                return Result.error("无法读取图片文件，请检查图片格式是否支持（支持 JPG/PNG/BMP）");
            }
            OrtInferenceServiceImpl.ClassificationResult result = ortInferenceService.classifyWithDetails(image);

            Map<String, Object> data = new HashMap<>();
            data.put("className", result.getClassName());
            data.put("cropName", result.getCropName());
            data.put("confidence", result.getConfidence());
            return Result.success(data);
        } catch (Exception e) {
            log.error("影像推理失败", e);
            return Result.error("推理失败: " + e.getMessage());
        }
    }

    @PostMapping("/classify/field/{fieldId}")
    @ApiOperation("上传遥感影像切片，自动分类并更新地块作物类型")
    public Result<Map<String, Object>> classifyAndUpdate(@PathVariable Long fieldId,
                                                         @RequestParam("file") MultipartFile file) {
        try {
            BufferedImage image = ImageIO.read(file.getInputStream());
            if (image == null) {
                return Result.error("无法读取图片文件，请检查图片格式是否支持（支持 JPG/PNG/BMP）");
            }
            OrtInferenceServiceImpl.ClassificationResult result = ortInferenceService.classifyWithDetails(image);

            Integer cropTypeId = cropTypeService.getCropTypeIdByClassName(result.getClassName());

            if (cropTypeId != null) {
                Field field = fieldMapper.selectById(fieldId);
                if (field != null) {
                    field.setCropTypeId(cropTypeId);
                    fieldMapper.updateById(field);
                    log.info("地块 {} 作物类型更新为 {} (ID: {})", fieldId, result.getCropName(), cropTypeId);
                }
            }

            Map<String, Object> data = new HashMap<>();
            data.put("className", result.getClassName());
            data.put("cropName", result.getCropName());
            data.put("confidence", result.getConfidence());
            data.put("cropTypeId", cropTypeId);
            return Result.success(data);
        } catch (Exception e) {
            log.error("影像分类失败", e);
            return Result.error("分类失败：" + e.getMessage());
        }
    }

    @PostMapping("/compare")
    @ApiOperation("上传遥感影像切片，使用所有可用模型进行对比推理")
    public Result<OrtInferenceServiceImpl.ModelCompareResult> compare(@RequestParam("file") MultipartFile file) {
        try {
            BufferedImage image = ImageIO.read(file.getInputStream());
            if (image == null) {
                return Result.error("无法读取图片文件，请检查图片格式是否支持（支持 JPG/PNG/BMP）");
            }
            List<ModelVersion> allModels = modelVersionService.getAllModels();

            if (allModels.isEmpty()) {
                return Result.error("没有可用的模型");
            }

            OrtInferenceServiceImpl.ModelCompareResult compareResult = ortInferenceService.compareModels(image, allModels);
            return Result.success(compareResult);
        } catch (Exception e) {
            log.error("模型对比推理失败", e);
            return Result.error("对比推理失败：" + e.getMessage());
        }
    }

    @GetMapping("/metadata")
    @ApiOperation("获取当前加载的模型元数据")
    public Result<OrtInferenceServiceImpl.ModelMetadata> getModelMetadata() {
        return Result.success(ortInferenceService.getModelMetadata());
    }
}
