import axios from "axios";
import { getToken, logout } from "../utils/auth";
import BASE_URL from "../config/baseUrl";

// ── Axios instance ──
const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// ── Attach token to every request ──
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, (error) => Promise.reject(error));

// ── Auto logout on 401 ──
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error?.response?.status === 401) {
      logout();
      const isAuthPage = ["/login","/register","/forgot-password","/verify"].some(p => window.location.pathname.startsWith(p));
      if (!isAuthPage) { logout(); window.location.href = "/login"; }
    }
    return Promise.reject(error);
  }
);

// ═══════════════════════════════════════
// AUTH
// ═══════════════════════════════════════
export const loginUser = async (email, password) => {
  const res = await api.post("/auth/login", { email, password });
  return res.data;
};

export const registerUser = async (name, email, password) => {
  const res = await api.post("/auth/register", { name, email, password });
  return res.data;
};

export const getProfile = async () => {
  const res = await api.get("/auth/profile");
  return res.data;
};

export const updateProfile = async (data) => {
  const res = await api.put("/auth/profile", data);
  return res.data;
};

export const changePassword = async (currentPassword, newPassword) => {
  const res = await api.put("/auth/change-password", { currentPassword, newPassword });
  return res.data;
};

export const resetPasswordApi = async (email, newPassword) => {
  const res = await api.post("/auth/reset-password", { email, newPassword });
  return res.data;
};

// ═══════════════════════════════════════
// USER — CERTIFICATES
// ═══════════════════════════════════════
export const getUserCertificates = async () => {
  const res = await api.get("/certificates/my");
  return res.data;
};

export const getUserStats = async () => {
  const res = await api.get("/certificates/my/stats");
  return res.data;
};

export const requestCertificate = async (formData) => {
  const fd = new FormData();
  Object.entries(formData).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "") fd.append(key, val);
  });
  const res = await api.post("/certificates/request", fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const submitCorrectionRequest = async (certId, formData) => {
  const res = await api.post(`/certificates/${certId}/correction`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const downloadCertificate = async (certId) => {
  const res = await api.get(`/certificates/${certId}/download`, {
    responseType: "blob",
  });
  return res.data;
};

export const verifyCertificate = async (certNumber) => {
  const res = await api.get(`/certificates/verify/${certNumber}`);
  return res.data;
};

// User delete own certificate
export const deleteCertificateApi = async (certId) =>
  api.delete(`/certificates/${certId}`);

// ═══════════════════════════════════════
// ADMIN
// ═══════════════════════════════════════
export const getAllRequests = async () => {
  const res = await api.get("/admin/certificates");
  return res.data;
};

export const getAdminStats = async () => {
  const res = await api.get("/admin/stats");
  return res.data;
};

export const approveCertificate = async (certId) => {
  const res = await api.put(`/admin/certificates/${certId}/approve`);
  return res.data;
};

export const rejectCertificate = async (certId, reason) => {
  const res = await api.put(`/admin/certificates/${certId}/reject`, { reason });
  return res.data;
};

export const issueCertificate = async (certId, data) => {
  const res = await api.put(`/admin/certificates/${certId}/issue`, data);
  return res.data;
};

// ── NEW: Revoke certificate (admin only) ──
export const revokeCertificate = async (certId, reason) => {
  const res = await api.put(`/admin/certificates/${certId}/revoke`, { reason });
  return res.data;
};

// Admin delete certificate
export const adminDeleteCertificate = async (certId) =>
  api.delete(`/admin/certificates/${certId}`);

export const getAuditLogs = async (params = {}) => {
  const res = await api.get("/admin/audit-logs", { params });
  return res.data;
};

export const downloadPublicCertificate = async (certNumber) => {
  const res = await api.get(`/certificates/verify/${certNumber}/download`, {
    responseType: "blob",
  });
  return res.data;
};

export default api;