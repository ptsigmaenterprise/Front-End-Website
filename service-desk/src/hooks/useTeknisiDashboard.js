import { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API_ENDPOINT = "https://back-end-manpro.vercel.app/api/dashboard/teknisi";

export function useTeknisiDashboard({ onUnauthorized, year, month }) {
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
        throw new Error("Token otentikasi tidak ditemukan.");
      }

      const params = new URLSearchParams();
      if (year) {
        params.append('year', year);
      }
      if (month) {
        params.append('month', month);
      }
      const queryString = params.toString();
      const url = queryString ? `${API_ENDPOINT}?${queryString}` : API_ENDPOINT;

      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data && response.data.data) {
        setDashboardData(response.data.data);
      } else {
        throw new Error("Format data respons tidak valid.");
      }
    } catch (err) {
      console.error("Gagal mengambil data dashboard teknisi:", err);
      const errorMessage = err.response?.data?.message || err.message || "Terjadi kesalahan server.";
      setError(errorMessage);
      
      if (err.response?.status === 401 || err.response?.status === 403) {
        if (onUnauthorized) {
          onUnauthorized();
        }
      }
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized, year, month]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { dashboardData, loading, error, refetch: fetchData };
}
