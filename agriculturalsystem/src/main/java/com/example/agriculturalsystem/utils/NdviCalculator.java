package com.example.agriculturalsystem.utils;

public class NdviCalculator {

    /**
     * 计算NDVI
     * @param nir 近红外波段反射率
     * @param red 红光波段反射率
     * @return NDVI值，范围[-1,1]
     */
    public static double calculate(double nir, double red) {
        double denominator = nir + red;
        if (denominator == 0) {
            return 0;
        }
        return (nir - red) / denominator;
    }

    /**
     * 将8-bit DN值转换为反射率（简化示例）
     */
    public static double dnToReflectance(int dn, double scale, double offset) {
        return dn * scale + offset;
    }

    /**
     * 从Sentinel-2 L2A产品计算NDVI
     * @param band4 红光波段（B4）地表反射率，缩放10000
     * @param band8 近红外波段（B8）地表反射率，缩放10000
     */
    public static double fromSentinel2(int band4, int band8) {
        double red = band4 / 10000.0;
        double nir = band8 / 10000.0;
        return calculate(nir, red);
    }
}