import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { decodeJwt } from "../../utils/jwt.js";

// Helper functions (disamakan dengan Login.jsx)
const extractUserRole = (decodedToken) => {
  if (decodedToken?.role?.role_name) return decodedToken.role.role_name;
  if (typeof decodedToken?.role === "string") return decodedToken.role;
  if (decodedToken?.role_name) return decodedToken.role_name;
  return null;
};

const extractUserName = (decodedToken) => {
  if (decodedToken?.name) return decodedToken.name;
  if (decodedToken?.user?.name) return decodedToken.user.name;
  return null;
};

const extractUserId = (decodedToken) => {
  if (decodedToken?.user_id) return decodedToken.user_id;
  if (decodedToken?.sub) return decodedToken.sub;
  if (decodedToken?.id) return decodedToken.id;
  if (decodedToken?.user?.id) return decodedToken.user.id;
  return null;
};

const ROLE_ROUTE_MAP = {
  admin_diskominfo: "/admin-kota",
  admin_opd: "/admin-opd",
  pegawai_opd: "/opd",
  kasi: "/seksi",
  kabid: "/bidang",
  teknisi: "/teknisi",
  teknisi_pusat: "/teknisi",
};

export default function SSOHandler() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const processSSO = () => {
      const token = searchParams.get("token");

      if (!token) {
        // Jika tidak ada token, kembalikan ke login
        navigate("/login");
        return;
      }

      try {
        const decodedToken = decodeJwt(token);
        const userRole = extractUserRole(decodedToken);
        const userName = extractUserName(decodedToken);
        const userId = extractUserId(decodedToken);

        if (!decodedToken || !userRole) {
          throw new Error("Invalid token structure");
        }

        // Simpan ke localStorage
        const normalizedRole = userRole.toLowerCase().replace(/\s+/g, "_");
        
        localStorage.setItem("jwt_token", token);
        localStorage.setItem("user_role", normalizedRole);
        
        if (userName) localStorage.setItem("user_name", userName);
        if (userId) localStorage.setItem("user_id", userId);
        
        // Simpan user profile minimal jika ada
        if (decodedToken.user) {
            localStorage.setItem("user_profile", JSON.stringify(decodedToken.user));
        }

        // Redirect ke dashboard yang sesuai
        const targetRoute = ROLE_ROUTE_MAP[normalizedRole] || "/";
        navigate(targetRoute, { replace: true });

      } catch (error) {
        console.error("SSO Error:", error);
        navigate("/login?error=sso_failed");
      }
    };

    processSSO();
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">Memproses Login SSO...</p>
      </div>
    </div>
  );
}
