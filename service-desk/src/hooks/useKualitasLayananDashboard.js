import { useState, useEffect, useCallback } from "react";
import { getKbEffectiveDashboard } from "../services/dashboardService.js";

export const useKualitasLayananDashboard = ({ onUnauthorized, year, month } = {}) => {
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
        throw new Error("Authentication token not found. Please login again.");
      }

      const response = await getKbEffectiveDashboard(token, { year, month });
      setDashboardData(response);
    } catch (err) {
      console.error("Failed to fetch KB effective dashboard data:", err);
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
