import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // Railway backend URL
});

export default api;

