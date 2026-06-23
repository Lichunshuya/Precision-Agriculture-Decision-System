package com.example.agriculturalsystem.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.agriculturalsystem.dto.FieldDTO;
import com.example.agriculturalsystem.entity.Field;
import com.example.agriculturalsystem.entity.User;
import com.example.agriculturalsystem.exception.BusinessException;
import com.example.agriculturalsystem.mapper.FieldMapper;
import com.example.agriculturalsystem.mapper.UserMapper;
import com.example.agriculturalsystem.security.SecurityUtils;
import com.example.agriculturalsystem.service.FieldService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class FieldServiceImpl extends ServiceImpl<FieldMapper, Field> implements FieldService {

    private final FieldMapper fieldMapper;
    private final UserMapper userMapper;
    private final SecurityUtils securityUtils;

    @Override
    public Page<Field> getUserFields(int page, int size) {
        Long userId = securityUtils.getCurrentUserId();
        boolean isAdmin = securityUtils.isAdmin();
        // 非管理员只查询自己的地块
        Long filterUserId = isAdmin ? null : userId;
        return fieldMapper.selectPageWithGeo(new Page<>(page, size), filterUserId);
    }

    @Override
    public Page<Field> getAllFieldsWithUser(int page, int size) {
        return fieldMapper.selectPageWithUser(new Page<>(page, size));
    }

    @Override
    @Transactional
    public Field addField(FieldDTO fieldDTO) {
        Field field = new Field();
        BeanUtils.copyProperties(fieldDTO, field);
        Long currentUserId = securityUtils.getCurrentUserId();
        boolean isAdmin = securityUtils.isAdmin();
        // 管理员可以指定 userId，否则使用当前登录用户
        if (isAdmin && fieldDTO.getUserId() != null) {
            field.setUserId(fieldDTO.getUserId());
        } else {
            field.setUserId(currentUserId);
        }
        fieldMapper.insertField(field);
        return field;
    }

    @Override
    @Transactional
    public Field updateField(FieldDTO fieldDTO) {
        Field existing = fieldMapper.selectByIdWithGeo(fieldDTO.getId());
        if (existing == null) {
            throw new BusinessException("地块不存在");
        }
        
        // 保存原始的 userId
        Long originalUserId = existing.getUserId();
        
        BeanUtils.copyProperties(fieldDTO, existing);
        
        // 处理 userId
        boolean isAdmin = securityUtils.isAdmin();
        if (!isAdmin) {
            // 非管理员只能修改自己的地块
            existing.setUserId(securityUtils.getCurrentUserId());
        } else {
            // 管理员可以指定 userId，但如果没有指定，保持原始值
            if (fieldDTO.getUserId() == null) {
                existing.setUserId(originalUserId);
            }
        }
        
        fieldMapper.updateFieldWithGeo(existing);
        return existing;
    }

    @Override
    @Transactional
    public void deleteField(Long id) {
        fieldMapper.deleteById(id);
    }

    @Override
    public Field findByPoint(double lon, double lat) {
        return fieldMapper.findByPoint(lon, lat);
    }
}