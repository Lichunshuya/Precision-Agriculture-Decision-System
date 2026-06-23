package com.example.agriculturalsystem.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.example.agriculturalsystem.dto.FieldDTO;
import com.example.agriculturalsystem.entity.Field;

public interface FieldService extends IService<Field> {

    /**
     * 获取当前用户的地块分页列表
     */
    Page<Field> getUserFields(int page, int size);

    Page<Field> getAllFieldsWithUser(int page, int size);  // 管理员获取全部地块（含用户名）

    /**
     * 新增地块
     */
    Field addField(FieldDTO fieldDTO);

    /**
     * 更新地块信息
     */
    Field updateField(FieldDTO fieldDTO);

    /**
     * 删除地块
     */
    void deleteField(Long id);

    /**
     * 根据经纬度点查询包含该点的地块
     */
    Field findByPoint(double lon, double lat);
}