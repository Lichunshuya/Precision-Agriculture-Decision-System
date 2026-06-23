# 🌾 基于卫星遥感与深度学习的精准农业决策系统

> 李春舒· 软件工程 · 2026

[![GitHub stars](https://img.shields.io/badge/⭐-欢迎Star-brightgreen)](https://github.com/Lichunshuya/Precision-Agriculture-Decision-System)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-2.7.18-green)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-61dafb)](https://reactjs.org/)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.5.1-ee4c2c)](https://pytorch.org/)

---

## 📖 项目简介

本项目整合 **Sentinel‑2 卫星遥感**、**气象与土壤传感器**数据，利用改进的 **ResNet18 + CBAM 注意力机制** 进行作物生长监测，并基于 NDVI 阈值规则动态生成量化农事建议，为中小农户提供低门槛、可视化的精准农业决策支持。

**核心理念**：`数据监测 → 智能分析 → 决策支持`

**主要创新点**：
- 🧠 在 ResNet18 的每个残差块内部嵌入 **CBAM（通道+空间）** 双重注意力，提升遥感影像分类精度。
- 🔁 完整的 **PyTorch → ONNX → Spring Boot** 跨平台模型部署链路，推理耗时仅 13.5ms。
- 🌐 前后端分离全栈系统，包含地图监测、模型推理、决策闭环、多角色权限管理等十余个功能模块。

---

## 📊 模型性能一览

| 模型 | 参数量 | 最佳验证准确率 | 单张推理耗时 |
|------|--------|---------------|-------------|
| ResNet18 (Baseline) | 11.18M | 97.91% | 12.3 ms |
| ResNet18 + SE | 11.27M | 97.94% | 13.1 ms |
| **ResNet18 + CBAM** ✨ | **11.27M** | **98.07%** | **13.5 ms** |

> 🏆 CBAM 在第 73 个 Epoch 达到最优，相比基线提升 **0.16 个百分点**，而推理耗时仅增加 1.2 ms，体现了双重注意力的高效性。

---

## 🚀 技术架构

### 分层结构

| 层级 | 技术栈 |
|------|--------|
| **前端展示层** | React 18 + TypeScript + Vite · Ant Design 5 · Leaflet · ECharts · Axios |
| **后端服务层** | Spring Boot 2.7.18 · Spring Security + JWT · MyBatis-Plus · ONNX Runtime |
| **算法层** | PyTorch 2.5.1（训练） · ONNX（导出） · ONNX Runtime Java（推理） |
| **数据层** | MySQL 8.0 · Google Earth Engine（遥感） · Open‑Meteo API（气象） |

### 系统架构图（简述）

┌─────────────┐ ┌─────────────────┐ ┌──────────────────┐ ┌─────────┐
│ 前端展示层 │───▶│ 后端服务层 │───▶│ 算法层 │───▶│ 数据层 │
│ (React+TS) │ │ (Spring Boot) │ │ (ONNX Runtime) │ │ (MySQL) │
└─────────────┘ └─────────────────┘ └──────────────────┘ └─────────┘


---

## ✨ 主要功能

### 👨‍🌾 农户端
- **工作台** – 地块统计、NDVI 趋势、土壤湿度、降雨预报、待办建议
- **农田监测** – Leaflet 地图 + 联动图表（NDVI、气象、土壤）
- **地块管理** – 增删改查，支持 GeoJSON 边界绘制
- **模型推理** – 单模型分类 / 多模型对比（Baseline/SE/CBAM）
- **决策建议** – 查看灌溉/施肥/收割建议，标记执行并反馈
- **统计分析** – 作物分布、建议状态、平均 NDVI
- **个人设置** – 修改个人资料

### 👨‍💼 管理员端（额外）
- **管理仪表板** – 全局统计、模型版本管理（上传/激活）、多地块 NDVI 对比
- **全域地块** – 查看并管理所有用户的地块
- **用户管理** – 增删改用户，分配角色，启用/禁用账号
- **系统配置** – 动态调整 NDVI 阈值，手动触发 GEE 数据同步
- **操作日志** – 审计用户操作轨迹

---

## 📁 项目目录结构

```bash
agricultural/
├── VScode/                      # 前端工程
│   └── frontend/
│       ├── src/
│       │   ├── api/             # 接口封装
│       │   ├── components/      # 通用组件（地图、图表、布局等）
│       │   ├── pages/           # 所有页面组件
│       │   ├── context/         # 全局认证状态
│       │   ├── hooks/           # 自定义 Hooks
│       │   └── utils/           # 工具函数（请求、存储、导出）
│       ├── package.json
│       └── vite.config.ts
│
├── agriculturalsystem/          # 后端工程（Spring Boot）
│   ├── src/main/java/.../
│   │   ├── controller/          # REST API
│   │   ├── service/impl/        # 业务逻辑（决策引擎、GEE 同步等）
│   │   ├── mapper/              # MyBatis-Plus Mapper
│   │   ├── entity/              # 实体类
│   │   ├── config/              # 配置（安全、跨域、模型初始化）
│   │   ├── security/            # JWT 认证与授权
│   │   ├── scheduler/           # 定时任务（数据同步）
│   │   └── utils/               # 工具类（NDVI、GeoJSON 等）
│   ├── src/main/resources/
│   │   ├── mapper/              # MyBatis XML
│   │   ├── models/              # ONNX 模型文件（baseline/se/cbam）
│   │   └── application.yml      # 配置文件
│   └── pom.xml
│
├── DataTraining/                # 深度学习训练与消融实验（独立 Python）
│   ├── models/                  # ResNet18 + 注意力模块定义
│   ├── utils/                   # 数据集、度量、可视化
│   ├── train.py                 # 训练脚本
│   ├── export_onnx.py           # 导出 ONNX
│   └── requirements.txt
│
└── README.md                    # 本文档
