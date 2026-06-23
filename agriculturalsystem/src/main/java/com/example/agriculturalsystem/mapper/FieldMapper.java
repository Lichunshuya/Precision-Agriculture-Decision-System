package com.example.agriculturalsystem.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.example.agriculturalsystem.entity.Field;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface FieldMapper extends BaseMapper<Field> {

    List<Field> findIntersecting(@Param("minLon") double minLon,
                                 @Param("minLat") double minLat,
                                 @Param("maxLon") double maxLon,
                                 @Param("maxLat") double maxLat);

    Field findByPoint(@Param("lon") double lon, @Param("lat") double lat);

    int insertField(Field field);

    int updateFieldWithGeo(Field field);

    // 分页查询（带 GeoJSON，支持用户过滤）
    Page<Field> selectPageWithGeo(Page<Field> page, @Param("userId") Long userId);

    // 管理员分页查询（带用户名）
    Page<Field> selectPageWithUser(Page<Field> page);

    // 查询所有地块（带 GeoJSON）
    List<Field> selectAllWithGeo();

    // 根据 ID 查询（带 GeoJSON）—— 覆盖 MyBatis-Plus 的 selectById
    Field selectByIdWithGeo(@Param("id") Long id);
}