import request from '@/utils/request';

export const weatherApi = {
  // 获取实时天气预报
  getForecast: (lat: number, lon: number, days: number = 7) =>
    request.get('/weather/forecast', { params: { lat, lon, days } }),
};