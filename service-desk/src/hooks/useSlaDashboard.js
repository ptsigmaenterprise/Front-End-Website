import { useState, useEffect, useCallback } from "react";
import { getSlaDashboardData } from "../services/dashboardService.js";

export const useSlaDashboard = ({ onUnauthorized, year, month }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("jwt_token");
      if (!token) {
        if (onUnauthorized) {
          onUnauthorized();
        }
        throw new Error("Authentication token not found. Please login again.");
      }
      const response = await getSlaDashboardData(token, { year, month });
      if (response.data) {
        setDashboardData(response.data);
      } else {
        throw new Error("Invalid data structure from API.");
      }
    } catch (err) {
      console.error("Failed to fetch SLA dashboard data:", err);
      setError(err.message);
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
