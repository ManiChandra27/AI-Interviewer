import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000",
});

// Automatically inject custom Gemini API Key header if available
API.interceptors.request.use((config) => {
  const userKey = localStorage.getItem("gemini_api_key");
  if (userKey) {
    if (config.headers && typeof config.headers.set === "function") {
      config.headers.set("x-gemini-api-key", userKey);
    } else {
      if (!config.headers) config.headers = {};
      config.headers["x-gemini-api-key"] = userKey;
    }
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default API;
