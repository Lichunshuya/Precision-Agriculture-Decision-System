package com.example.agriculturalsystem.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.example.agriculturalsystem.entity.CropType;
import com.example.agriculturalsystem.mapper.CropTypeMapper;
import com.example.agriculturalsystem.service.CropTypeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class CropTypeServiceImpl implements CropTypeService {

    private final CropTypeMapper cropTypeMapper;

    private static final Map<String, String> EUROSAT_TO_CROP_NAME = new HashMap<>();
    private static final Map<String, String> EUROSAT_TO_CROP_CODE = new HashMap<>();

    static {
        EUROSAT_TO_CROP_NAME.put("AnnualCrop", "小麦");
        EUROSAT_TO_CROP_NAME.put("PermanentCrop", "玉米");
        EUROSAT_TO_CROP_NAME.put("HerbaceousVegetation", "水稻");
        EUROSAT_TO_CROP_NAME.put("Pasture", "大豆");
        EUROSAT_TO_CROP_NAME.put("Forest", "林地");
        EUROSAT_TO_CROP_NAME.put("Highway", "道路/建设用地");
        EUROSAT_TO_CROP_NAME.put("Industrial", "工业用地");
        EUROSAT_TO_CROP_NAME.put("Residential", "居民区");
        EUROSAT_TO_CROP_NAME.put("River", "水域");
        EUROSAT_TO_CROP_NAME.put("SeaLake", "水域");

        EUROSAT_TO_CROP_CODE.put("AnnualCrop", "wheat");
        EUROSAT_TO_CROP_CODE.put("PermanentCrop", "corn");
        EUROSAT_TO_CROP_CODE.put("HerbaceousVegetation", "rice");
        EUROSAT_TO_CROP_CODE.put("Pasture", "soybean");
    }

    @Override
    public Integer getCropTypeIdByClassName(String eurosatClassName) {
        String cropCode = EUROSAT_TO_CROP_CODE.get(eurosatClassName);
        if (cropCode == null) {
            return null;
        }
        CropType cropType = cropTypeMapper.selectOne(
                new LambdaQueryWrapper<CropType>()
                        .eq(CropType::getCropCode, cropCode)
                        .last("LIMIT 1")
        );
        if (cropType == null) {
            log.warn("未找到作物代码 {} 对应的作物类型", cropCode);
            return null;
        }
        return cropType.getId();
    }

    @Override
    public CropType getCropTypeById(Integer id) {
        return cropTypeMapper.selectById(id);
    }

    @Override
    public List<CropType> getAllCropTypes() {
        return cropTypeMapper.selectList(null);
    }

    @Override
    public String getEuroSatToCropName(String eurosatClassName) {
        return EUROSAT_TO_CROP_NAME.getOrDefault(eurosatClassName, "未知");
    }
}
