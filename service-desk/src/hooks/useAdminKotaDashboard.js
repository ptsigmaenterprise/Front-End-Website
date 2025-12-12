import { useState, useEffect, useCallback } from "react";
import { getAdminKotaDashboard } from "../services/dashboardService.js";

export const useAdminKotaDashboard = ({ onUnauthorized, year, month } = {}) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("jwt_token");
      if (!token) {
        if (onUnauthorized) onUnauthorized();
        throw new Error("Token otentikasi tidak ditemukan.");
      }

      const response = await getAdminKotaDashboard(token, { year, month });
      setDashboardData(response);
    } catch (err) {
      console.error("Failed to fetch admin kota dashboard data:", err);
      setError(err.message || "Terjadi kesalahan saat memuat data");
      if (err.message.includes("401") || err.message.includes("Unauthorized")) {
        if (onUnauthorized) onUnauthorized();
      }
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized, year, month]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { dashboardData, loading, error, refetch: fetchData };
};
