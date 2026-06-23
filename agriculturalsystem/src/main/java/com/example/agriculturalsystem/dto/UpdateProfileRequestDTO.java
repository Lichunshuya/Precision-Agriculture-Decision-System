package com.example.agriculturalsystem.dto;

import lombok.Data;

@Data
public class UpdateProfileRequestDTO {
    private String realName;
    private String phone;
    private String email;
}