package com.example.agriculturalsystem.vo;

import lombok.Data;

@Data
public class UserVO {
    private Long id;
    private String username;
    private String realName;
    private String avatar;
    private String phone;
    private String email;
}