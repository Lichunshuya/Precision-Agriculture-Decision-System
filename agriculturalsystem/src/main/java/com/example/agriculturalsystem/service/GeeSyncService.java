package com.example.agriculturalsystem.service;

public interface GeeSyncService {
    void syncNdviForAllFields();
    void syncNdviForField(Long fieldId);
}