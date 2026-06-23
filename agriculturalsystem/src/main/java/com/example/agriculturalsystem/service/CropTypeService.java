package com.example.agriculturalsystem.service;

import com.example.agriculturalsystem.entity.CropType;

import java.util.List;

public interface CropTypeService {
    Integer getCropTypeIdByClassName(String eurosatClassName);
    CropType getCropTypeById(Integer id);
    List<CropType> getAllCropTypes();
    String getEuroSatToCropName(String eurosatClassName);
}
