import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { ApiResult } from "@/types";

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 30000,
});

request.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

request.interceptors.response.use(
  (response) => {
    const res = response.data as ApiResult<any>;
    if (res.code !== 200) {
      // 业务错误，直接拒绝，由调用方处理提示
      return Promise.reject(new Error(res.message || "请求失败"));
    }
    return response;
  },
  (error: AxiosError<ApiResult<any>>) => {
    if (error.response?.status === 401) {
      // 认证过期，跳转登录
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
      return Promise.reject(new Error("登录已过期"));
    }
    // 其他错误（包括403、500等）直接抛出，由调用方处理
    return Promise.reject(error);
  },
);

export default request;
