import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "https://chat-app-0e6h.onrender.com/api";

const api = axios.create({ baseURL: API_URL });

// Attach the JWT to every request once the user is logged in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("chatwave_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
