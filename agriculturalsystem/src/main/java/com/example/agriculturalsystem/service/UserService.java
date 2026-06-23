package com.example.agriculturalsystem.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.example.agriculturalsystem.dto.UpdateProfileRequestDTO;
import com.example.agriculturalsystem.entity.User;
import java.util.Map;

public interface UserService extends IService<User> {
    Map<String, Object> login(String username, String password);
    void register(User user);
    User getByUsername(String username);
    User updateProfile(Long userId, UpdateProfileRequestDTO request);
}