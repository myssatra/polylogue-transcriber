import axios from 'axios';
import UserService from '../services/UserService';
import { error } from 'console';

// Создаем экземпляр Axios
const http = axios.create({
  baseURL: "http://localhost:8000/api/v0",
  headers: {
    "Content-Type": "application/json",
  },
});

// Интерсептор для добавления токена в заголовки
http.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      // console.log(`Request to ${config.url} with token: ${token.slice(0, 10)}...`);
    } else {
      console.log(`No token found for request to ${config.url}`);
    }
    return config;
  },
  (error) => {
    console.error("Request error:", error);
    return Promise.reject(error);
  }
);

// Интерсептор для проброса ответов и ошибок
http.interceptors.response.use(
  (response) => {
    console.log(`Response from ${response.config.url}: ${response.status}`);
    return response;
  },
  (error) => {
    console.error(`Response error from ${error.config?.url}: ${error.response?.status}`);
    return Promise.reject(error);
  }
);

export default http;