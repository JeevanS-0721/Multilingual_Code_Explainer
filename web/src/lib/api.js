// web/src/lib/api.js
import axios from "axios";

// Backend Flask URL
const BASE_URL = "http://127.0.0.1:5000";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 200000,
  headers: {
    "Content-Type": "application/json"
  }
});

/**
 * detectLanguage(code)
 */
api.detectLanguage = async function (code) {
  const payload = { code: String(code || "") };
  const res = await api.post("/detect-language", payload);
  return res.data;
};

export default api;
