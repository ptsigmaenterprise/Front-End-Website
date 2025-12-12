import { useState, useEffect, useRef } from "react";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

export const useGamification = ({ onUnauthorized } = {}) => {
  const [gamificationData, setGamificationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const onUnauthorizedRef = useRef(onUnauthorized);

  useEffect(() => {
    onUnauthorizedRef.current = onUnauthorized;
  }, [onUnauthorized]);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem("jwt_token");
        if (!token) {
          if (onUnauthorizedRef.current) onUnauthorizedRef.current();
          throw new Error("Token otentikasi tidak ditemukan.");
        }

        const response = await fetch(`${API_BASE_URL}/api/dashboard/gamification`, {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            if (onUnauthorizedRef.current) onUnauthorizedRef.current();
            throw new Error("Unauthorized");
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        
        if (isMounted) {
          setGamificationData(result.data);
        }
      } catch (err) {
        console.error("Failed to fetch gamification data:", err);
        if (isMounted) {
          setError(err.message || "Terjadi kesalahan saat memuat data");
        }
        if (err.message.includes("401") || err.message.includes("Unauthorized")) {
          if (onUnauthorizedRef.current) onUnauthorizedRef.current();
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, []);

  return { gamificationData, loading, error };
};
