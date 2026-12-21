import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const TOKEN_KEY = "pulsetriage_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

const authClient = axios.create({ baseURL: `${API_URL}/auth` });

export const registerUser = async (payload) => {
  const { data } = await authClient.post("/register", payload);
  return data; // { token, user }
};

export const loginUser = async (payload) => {
  const { data } = await authClient.post("/login", payload);
  return data; // { token, user }
};

export const fetchCurrentUser = async (token) => {
  const { data } = await authClient.get("/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.user;
};