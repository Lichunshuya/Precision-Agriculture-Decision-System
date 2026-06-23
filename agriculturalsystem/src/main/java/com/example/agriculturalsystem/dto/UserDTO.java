package com.example.agriculturalsystem.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class UserDTO {
    private Long id;
    private String username;
    private String realName;
    private String phone;
    private String email;
    private String avatar;
    private Integer status;
    private List<String> roles;
    private LocalDateTime createTime;
    private LocalDateTime lastLoginTime;
}