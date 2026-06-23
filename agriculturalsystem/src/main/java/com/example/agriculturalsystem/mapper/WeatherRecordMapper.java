package com.example.agriculturalsystem.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.agriculturalsystem.entity.WeatherRecord;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface WeatherRecordMapper extends BaseMapper<WeatherRecord> {
}