import { supabase } from "../lib/supabase.js";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/api`;

export const getTotalTicketCount = async () => {
  try {
    // Query langsung ke Supabase database
    const { count, error } = await supabase
      .from('ticket')
      .select('*', { count: 'exact', head: true });

    if (error) {
      console.error("Supabase error:", error);
      throw new Error(error.message || "Gagal memuat jumlah tiket");
    }

    return count || 0;
  } catch (error) {
    console.error("Error fetching total ticket count:", error);
    throw error;
  }
};

export const getKbEffectiveDashboard = async (token, filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (filters.year) params.append("year", filters.year);
    if (filters.month) params.append("month", filters.month);

    const response = await fetch(`${API_URL}/dashboard/kb-effective?${params.toString()}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const message =
        (isJson && (payload?.message || payload?.error)) ||
        (typeof payload === "string" && payload.trim().length > 0
          ? payload
          : "Gagal memuat data kualitas layanan");
      throw new Error(message);
    }

    return payload;
  } catch (error) {
    console.error("Error fetching KB effective dashboard data:", error);
    throw error;
  }
};

export const getAdminKotaDashboard = async (token, filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (filters.year) params.append("year", filters.year);
    if (filters.month) params.append("month", filters.month);

    const response = await fetch(`${API_URL}/dashboard/admin-kota?${params.toString()}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const message =
        (isJson && (payload?.message || payload?.error)) ||
        (typeof payload === "string" && payload.trim().length > 0
          ? payload
          : "Gagal memuat data dashboard admin kota");
      throw new Error(message);
    }

    return payload;
  } catch (error) {
    console.error("Error fetching admin kota dashboard data:", error);
    throw error;
  }
};

export const getSlaDashboardData = async (token, filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (filters.year) params.append("year", filters.year);
    if (filters.month) params.append("month", filters.month);

    const response = await fetch(`${API_URL}/dashboard/sla-performance?${params.toString()}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const message =
        (isJson && (payload?.message || payload?.error)) ||
        (typeof payload === "string" && payload.trim().length > 0
          ? payload
          : "Network response was not ok");
      throw new Error(message);
    }

    return payload;
  } catch (error) {
    console.error("Error fetching SLA dashboard data:", error);
    throw error;
  }
};
