package com.example.agriculturalsystem.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.example.agriculturalsystem.entity.CropType;
import com.example.agriculturalsystem.entity.Field;
import com.example.agriculturalsystem.entity.NdviRecord;
import com.example.agriculturalsystem.mapper.NdviRecordMapper;
import com.example.agriculturalsystem.service.CropTypeService;
import com.example.agriculturalsystem.service.ModelInferenceService;
import com.example.agriculturalsystem.service.OrtInferenceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.File;
import java.math.BigDecimal;

@Slf4j
@Service
@RequiredArgsConstructor
public class ModelInferenceServiceImpl implements ModelInferenceService {

    private final OrtInferenceService ortInferenceService;
    private final NdviRecordMapper ndviRecordMapper;
    private final CropTypeService cropTypeService;

    @Override
    public String classifyField(Field field, String imagePath) {
        try {
            BufferedImage image = ImageIO.read(new File(imagePath));
            return ortInferenceService.classify(image);
        } catch (Exception e) {
            log.error("地块 {} 分类失败: {}", field.getId(), e.getMessage());
            return "未知";
        }
    }

    @Override
    public OrtInferenceServiceImpl.ClassificationResult classifyFieldWithDetails(Field field, String imagePath) {
        try {
            BufferedImage image = ImageIO.read(new File(imagePath));
            return ortInferenceService.classifyWithDetails(image);
        } catch (Exception e) {
            log.error("地块 {} 分类失败: {}", field.getId(), e.getMessage());
            return new OrtInferenceServiceImpl.ClassificationResult("推理失败", "未知", 0f, new float[0]);
        }
    }

    @Override
    public double predictNdvi(Field field) {
        if (field == null) {
            return 0.5;
        }

        NdviRecord latestRecord = ndviRecordMapper.selectOne(
                new LambdaQueryWrapper<NdviRecord>()
                        .eq(NdviRecord::getFieldId, field.getId())
                        .orderByDesc(NdviRecord::getRecordDate)
                        .last("LIMIT 1")
        );

        if (latestRecord != null && latestRecord.getNdviValue() != null) {
            return latestRecord.getNdviValue().doubleValue();
        }

        if (field.getCropTypeId() != null) {
            CropType cropType = cropTypeService.getCropTypeById(field.getCropTypeId());
            if (cropType != null) {
                BigDecimal low = cropType.getNdviLowThreshold();
                BigDecimal high = cropType.getNdviHighThreshold();
                if (low != null && high != null) {
                    double mid = (low.doubleValue() + high.doubleValue()) / 2.0;
                    log.info("地块 {} 无NDVI记录，使用作物类型 {} 的NDVI中值: {}",
                            field.getId(), cropType.getCropName(), mid);
                    return mid;
                }
            }
        }

        log.warn("地块 {} 无NDVI记录且无作物类型，返回默认值 0.5", field.getId());
        return 0.5;
    }
}
