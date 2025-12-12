import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Mail,
  Lock,
  CheckCircle,
  XCircle,
  Eye,
  EyeOff,
  Download,
} from "lucide-react";
import axios from "axios";
import { decodeJwt } from "../../utils/jwt.js";
import { useHideFooter } from "../../hooks/useHideFooter.js";

const SIGMA_API_BASE_URL = import.meta.env.VITE_SIGMA_API_BASE_URL;
const LOGIN_ENDPOINT = `${SIGMA_API_BASE_URL}/api/sso/auth/login`;
const APK_DOWNLOAD_LINK = "#"; // Link Google Drive Apk

const extractUserRole = (decodedToken, apiUser) => {
  if (decodedToken?.role?.role_name) {
    return decodedToken.role.role_name;
  }

  if (typeof decodedToken?.role === "string") {
    return decodedToken.role;
  }

  if (decodedToken?.role_name) {
    return decodedToken.role_name;
  }

  if (apiUser?.role?.role_name) {
    return apiUser.role.role_name;
  }

  if (typeof apiUser?.role === "string") {
    return apiUser.role;
  }

  return null;
};

const extractUserName = (decodedToken, apiUser) => {
  if (decodedToken?.name) {
    return decodedToken.name;
  }

  if (decodedToken?.user?.name) {
    return decodedToken.user.name;
  }

  if (apiUser?.name) {
    return apiUser.name;
  }

  if (apiUser?.full_name) {
    return apiUser.full_name;
  }

  return null;
};

const extractUserId = (decodedToken, apiUser) => {
  if (decodedToken?.user_id) {
    return decodedToken.user_id;
  }

  if (decodedToken?.sub) {
    return decodedToken.sub;
  }

  if (decodedToken?.id) {
    return decodedToken.id;
  }

  if (decodedToken?.user?.id) {
    return decodedToken.user.id;
  }

  if (apiUser?.user_id) {
    return apiUser.user_id;
  }

  if (apiUser?.id) {
    return apiUser.id;
  }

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

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [popupType, setPopupType] = useState(""); // 'success' or 'error'
  const [navigatingRole, setNavigatingRole] = useState(null); // To store role for navigation after popup

  // Hide footer when popup is shown
  useHideFooter(showPopup);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setShowPopup(false); // Hide any previous popups
    setNavigatingRole(null);

    try {
      const response = await axios.post(LOGIN_ENDPOINT, {
        email,
        password,
      });

      const { token, user } = response.data; // Assuming the API returns a 'token' field

      if (!token) {
        throw new Error("JWT token not found in response.");
      }

      const decodedToken = decodeJwt(token);
      const userRole = extractUserRole(decodedToken, user);
      const userName = extractUserName(decodedToken, user);
      const userId = extractUserId(decodedToken, user);
      if (!decodedToken || !userRole) {
        throw new Error("Role not found in JWT token.");
      }

      // Store the token (and potentially other user data if needed)
      const normalizedRole = userRole.toLowerCase().replace(/\s+/g, "_");
      localStorage.setItem("jwt_token", token);
      localStorage.setItem("user_role", normalizedRole);
      if (userName) {
        localStorage.setItem("user_name", userName);
      } else {
        localStorage.removeItem("user_name");
      }
      if (userId) {
        localStorage.setItem("user_id", userId);
      } else {
        localStorage.removeItem("user_id");
      }
      if (user) {
        try {
          localStorage.setItem("user_profile", JSON.stringify(user));
        } catch (storageError) {
          console.error("Failed to store user profile:", storageError);
          localStorage.removeItem("user_profile");
        }
      } else {
        localStorage.removeItem("user_profile");
      }
      setPopupMessage("Login berhasil!");
      setPopupType("success");
      setShowPopup(true);
      setNavigatingRole(normalizedRole); // Store role for navigation
    } catch (err) {
      setError("Login gagal. Silakan periksa email dan kata sandi Anda.");
      setPopupMessage(
        "Login gagal. Silakan periksa email dan kata sandi Anda."
      );
      setPopupType("error");
      setShowPopup(true);
      setNavigatingRole(null); // Clear role on error
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Effect for automatic navigation after success popup
  useEffect(() => {
    if (showPopup && popupType === "success" && navigatingRole) {
      const timer = setTimeout(() => {
        setShowPopup(false); // Hide popup
        const fallbackRoute = ROLE_ROUTE_MAP[navigatingRole] || "/";
        navigate(fallbackRoute);
      }, 1000); // 1 second delay

      return () => clearTimeout(timer); // Cleanup on unmount or if dependencies change
    }
  }, [showPopup, popupType, navigatingRole, navigate]);

  const handlePopupClose = () => {
    setShowPopup(false);
    // Navigation for success is now handled by useEffect
    // This function is primarily for dismissing error popups manually
  };

  return (
    <>
      <div
        className={`min-h-screen px-4 py-12 flex items-center justify-center transition-colors duration-300 ${
          isDarkMode ? "bg-gray-950" : "bg-slate-50"
        }`}
      >
        <div className="w-full max-w-md">
          <div
            className={`rounded-3xl border p-8 shadow-lg transition-colors duration-300 ${
              isDarkMode
                ? "bg-gray-900 border-gray-700 shadow-black/30"
                : "bg-white border-slate-200 shadow-slate-200"
            }`}
          >
            <div className="mb-8 space-y-2 text-center">
              <img
                src="/images/logos/sedia-logo.png"
                alt="Sedia Logo"
                className="mx-auto h-10 w-auto"
              />
              <div className="space-y-1">
                <p
                  className={`text-xs uppercase tracking-[0.35em] ${
                    isDarkMode ? "text-indigo-400" : "text-indigo-400"
                  }`}
                >
                  SEDIA
                </p>
                <p
                  className={`text-sm ${
                    isDarkMode ? "text-gray-400" : "text-slate-500"
                  }`}
                >
                  Service Desk Incident Application
                </p>
              </div>
              <div className="pt-4 space-y-2">
                <h1
                  className={`text-2xl font-semibold ${
                    isDarkMode ? "text-white" : "text-slate-900"
                  }`}
                >
                  Masuk akun
                </h1>
                <p
                  className={`text-sm ${
                    isDarkMode ? "text-gray-400" : "text-slate-500"
                  }`}
                >
                  Gunakan kredensial resmi Diskominfo untuk melanjutkan.
                </p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label
                  className={`mb-2 block text-xs font-semibold uppercase tracking-[0.2em] ${
                    isDarkMode ? "text-gray-400" : "text-slate-400"
                  }`}
                >
                  Email
                </label>
                <div className="relative">
                  <span
                    className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${
                      isDarkMode ? "text-gray-500" : "text-slate-400"
                    }`}
                  >
                    <Mail className="h-5 w-5" />
                  </span>
                  <input
                    type="email"
                    placeholder="nama@instansi.go.id"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full rounded-2xl border py-3.5 pl-12 pr-4 outline-none transition focus:ring-2 ${
                      isDarkMode
                        ? "bg-gray-800 border-gray-700 text-white focus:border-indigo-500 focus:ring-indigo-900 placeholder-gray-500"
                        : "bg-white border-slate-200 text-slate-900 focus:border-indigo-500 focus:ring-indigo-100"
                    }`}
                  />
                </div>
              </div>

              <div>
                <label
                  className={`mb-2 block text-xs font-semibold uppercase tracking-[0.2em] ${
                    isDarkMode ? "text-gray-400" : "text-slate-400"
                  }`}
                >
                  Password
                </label>
                <div className="relative">
                  <span
                    className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${
                      isDarkMode ? "text-gray-500" : "text-slate-400"
                    }`}
                  >
                    <Lock className="h-5 w-5" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Masukkan password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full rounded-2xl border py-3.5 pl-12 pr-12 outline-none transition focus:ring-2 ${
                      isDarkMode
                        ? "bg-gray-800 border-gray-700 text-white focus:border-indigo-500 focus:ring-indigo-900 placeholder-gray-500"
                        : "bg-white border-slate-200 text-slate-900 focus:border-indigo-500 focus:ring-indigo-100"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute right-4 top-1/2 -translate-y-1/2 transition ${
                      isDarkMode
                        ? "text-gray-500 hover:text-gray-300"
                        : "text-slate-400 hover:text-slate-600"
                    }`}
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  className={`rounded-2xl border px-4 py-3 text-sm ${
                    isDarkMode
                      ? "border-red-900/50 bg-red-900/20 text-red-400"
                      : "border-red-100 bg-red-50 text-red-600"
                  }`}
                >
                  {error}
                </div>
              )}

              <div
                className={`flex flex-wrap items-center justify-between gap-3 text-xs ${
                  isDarkMode ? "text-gray-500" : "text-slate-500"
                }`}
              >
                <span>Jam layanan Senin–Jumat, 08.00–17.00</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`active-press flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold text-white transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed ${
                  isDarkMode
                    ? "bg-indigo-600 hover:bg-indigo-500 focus:ring-indigo-900 disabled:bg-indigo-900"
                    : "bg-indigo-500 hover:bg-indigo-600 focus:ring-indigo-100 disabled:bg-indigo-300"
                }`}
              >
                {loading ? (
                  <>
                    <span className="flex h-4 w-4 animate-spin rounded-full border-2 border-white/70 border-r-transparent" />
                    Memproses...
                  </>
                ) : (
                  "Masuk sekarang"
                )}
              </button>

              <div className="mt-4 text-center">
                <Link
                  to="/"
                  className={`text-sm font-medium transition-colors ${
                    isDarkMode
                      ? "text-indigo-400 hover:text-indigo-300"
                      : "text-indigo-600 hover:text-indigo-700"
                  }`}
                >
                  Tidak punya akun?
                </Link>
              </div>

              {/* Download App Section */}
              <div
                className={`mt-8 pt-6 border-t ${
                  isDarkMode ? "border-gray-800" : "border-gray-100"
                }`}
              >
                <p
                  className={`text-xs text-center mb-3 ${
                    isDarkMode ? "text-gray-500" : "text-slate-400"
                  }`}
                >
                  Akses lebih mudah melalui aplikasi mobile
                </p>
                <a
                  href={APK_DOWNLOAD_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-center gap-2 w-full rounded-xl py-3 text-sm font-medium transition ${
                    isDarkMode
                      ? "bg-gray-800 text-indigo-400 hover:bg-gray-700 hover:text-indigo-300"
                      : "bg-slate-50 text-indigo-600 hover:bg-slate-100 hover:text-indigo-700"
                  }`}
                >
                  <Download className="h-4 w-4" />
                  Download Aplikasi Android
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
      {showPopup && popupType === "success" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm">
          <div
            className={`w-full max-w-sm rounded-2xl border p-8 text-center shadow-lg ${
              isDarkMode
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-slate-200"
            }`}
          >
            <span
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
                isDarkMode
                  ? "bg-emerald-900/30 text-emerald-400"
                  : "bg-emerald-100 text-emerald-500"
              }`}
            >
              <CheckCircle className="h-9 w-9" />
            </span>
            <p
              className={`mt-5 text-xl font-semibold ${
                isDarkMode ? "text-white" : "text-slate-800"
              }`}
            >
              Berhasil Masuk!
            </p>
            <p
              className={`mt-1 text-sm ${
                isDarkMode ? "text-gray-400" : "text-slate-500"
              }`}
            >
              Anda akan diarahkan ke dashboard utama dalam beberapa saat.
            </p>
          </div>
        </div>
      )}
      {showPopup && popupType === "error" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm">
          <div
            className={`w-full max-w-sm rounded-2xl border p-8 text-center shadow-lg ${
              isDarkMode
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-slate-200"
            }`}
          >
            <span
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
                isDarkMode
                  ? "bg-red-900/30 text-red-400"
                  : "bg-red-100 text-red-500"
              }`}
            >
              <XCircle className="h-9 w-9" />
            </span>
            <p
              className={`mt-5 text-xl font-semibold ${
                isDarkMode ? "text-red-400" : "text-red-500"
              }`}
            >
              Login Gagal!
            </p>
            <p
              className={`mt-1 text-sm ${
                isDarkMode ? "text-gray-400" : "text-slate-500"
              }`}
            >
              {popupMessage}
            </p>
            <button
              onClick={handlePopupClose}
              className={`mt-5 inline-flex items-center justify-center rounded-xl px-6 py-2.5 text-sm font-semibold text-white transition focus:outline-none focus:ring-2 ${
                isDarkMode
                  ? "bg-red-600 hover:bg-red-500 focus:ring-red-900"
                  : "bg-red-500 hover:bg-red-400 focus:ring-red-200"
              }`}
            >
              Coba lagi
            </button>
          </div>
        </div>
      )}
    </>
  );
}
