import axios, { AxiosError, AxiosResponse } from "axios";
import { JWT_HOST_API } from "@/configs/auth";
import { notifyAuthSessionExpired } from "./authEvents";

const axiosInstance = axios.create({
  baseURL: JWT_HOST_API,
});

axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("authToken");
      delete axiosInstance.defaults.headers.common.Authorization;
      notifyAuthSessionExpired();
    }

    return Promise.reject(error.response?.data || "Something went wrong");
  },
);

export default axiosInstance;
