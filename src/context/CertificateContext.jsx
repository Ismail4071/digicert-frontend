import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getToken } from "../utils/auth";
import {
  getUserCertificates,
  getUserStats,
  requestCertificate,
  submitCorrectionRequest,
} from "../services/api";

const CertificateContext = createContext();

export const CertificateProvider = ({ children }) => {
  const [certificates, setCertificates] = useState([]);
  const [stats, setStats] = useState({
    total: 0, pending: 0, approved: 0,
    issued: 0, correction: 0, rejected: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const fetchCertificates = useCallback(async () => {
    if (!getToken()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getUserCertificates();
      setCertificates(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to fetch");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    if (!getToken()) return;
    try {
      const data = await getUserStats();
      setStats(data);
    } catch (err) {
      console.error("Stats fetch failed:", err);
    }
  }, []);

  const submitRequest = async (formData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await requestCertificate(formData);
      await fetchCertificates();
      await fetchStats();
      return { success: true, data: res };
    } catch (err) {
      const message = err?.response?.data?.message || "Request failed";
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const submitCorrection = async (certId, formData) => {
    setLoading(true);
    setError(null);
    try {
      await submitCorrectionRequest(certId, formData);
      setCertificates((prev) =>
        prev.map((c) => c._id === certId ? { ...c, status: "correction" } : c)
      );
      setStats((prev) => ({ ...prev, correction: prev.correction + 1 }));
      return { success: true };
    } catch (err) {
      const message = err?.response?.data?.message || "Correction failed";
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const updateCertStatus = (certId, newStatus) => {
    setCertificates((prev) =>
      prev.map((c) => c._id === certId ? { ...c, status: newStatus } : c)
    );
  };

  const refresh = useCallback(() => {
    if (!getToken()) return;
    fetchCertificates();
    fetchStats();
  }, [fetchCertificates, fetchStats]);

  useEffect(() => {
    if (getToken()) refresh();
  }, [refresh]);

  return (
    <CertificateContext.Provider value={{
      certificates, stats, loading, error,
      fetchCertificates, fetchStats,
      submitRequest, submitCorrection,
      updateCertStatus, refresh,
    }}>
      {children}
    </CertificateContext.Provider>
  );
};

export const useCertificates = () => {
  const ctx = useContext(CertificateContext);
  if (!ctx) throw new Error("useCertificates must be used inside CertificateProvider");
  return ctx;
};

export default CertificateContext;