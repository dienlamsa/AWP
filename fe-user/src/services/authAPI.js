import axios from "./axiosInstance";

export const AuthAPI = {
  register: (data) => axios.post("/auth/register", data),
  login: (data) => axios.post("/auth/login", data),
  getProfile: () => axios.get("/auth/profile"),
};