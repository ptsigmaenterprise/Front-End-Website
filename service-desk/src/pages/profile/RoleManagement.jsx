import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Building2 } from "lucide-react";
import Navbar from "../../components/layout/Navbar.jsx";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";
import { useLogout } from "../../hooks/useLogout.js";
import { decodeJwt } from "../../utils/jwt.js";

const ROLE_DISPLAY_NAMES = {
  pegawai_opd: "Pegawai OPD",
  kasi: "Kepala Seksi",
  kabid: "Kepala Bidang",
  teknisi: "Teknisi",
  masyarakat: "Masyarakat",
  admin_opd: "Admin OPD",
  admin_kota: "Admin Kota",
};

export default function RoleManagement() {
  const navigate = useNavigate();
  const handleLogout = useLogout();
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

  const [roles, setRoles] = useState([]);
  const [userDepartment, setUserDepartment] = useState("");
  const [userRole, setUserRole] = useState("");
  const [layoutKey, setLayoutKey] = useState("admin-opd");

  React.useEffect(() => {
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    const storedRole = localStorage.getItem("user_role");
    
    if (token) {
      try {
        const decoded = decodeJwt(token);
        const dept = decoded.department || decoded.departemen || "Tidak ada departemen";
        const role = storedRole || decoded.role || "";
        
        setUserDepartment(dept);
        setUserRole(role);
        
        // Set layout based on role
        if (role === "admin_diskominfo" || role === "admin_kota") {
          setLayoutKey("admin-kota");
        } else {
          setLayoutKey("admin-opd");
        }
      } catch (error) {
        console.error("Error decoding token:", error);
        setUserDepartment("Tidak ada departemen");
      }
    }
  }, []);

  const toggleDarkMode = React.useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  const availableRoles = [
    "pegawai_opd",
    "kasi",
    "kabid",
    "teknisi",
    "admin_opd",
  ];

  useEffect(() => {
    setRoles(availableRoles);
  }, []);

  const { links: navLinks, actions: navActions } = useMemo(
    () =>
      getNavbarVariant(layoutKey, {
        onLogout: handleLogout,
        toggleDarkMode,
        isDarkMode,
      }),
    [layoutKey, handleLogout, toggleDarkMode, isDarkMode]
  );

  const isAdminKota = userRole === "admin_diskominfo" || userRole === "admin_kota";

  const handleRoleClick = (role) => {
    navigate(`/role-management/${role}`);
  };

  return (
    <div
      className={`relative font-sans min-h-screen transition-colors duration-500 ${
        isDarkMode ? "bg-gray-950 text-gray-100" : "bg-gray-50 text-gray-900"
      }`}
    >
      {/* Background Layer */}
      <div
        className={`absolute inset-0 ${
          isDarkMode ? "opacity-20" : "opacity-100"
        }`}
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "cover",
          backgroundAttachment: "scroll",
        }}
      >
        <div
          className="absolute bottom-0 left-0 w-full h-1/3"
          style={{
            background: isDarkMode
              ? "linear-gradient(to top, rgba(30, 27, 75, 0.9), transparent)"
              : "linear-gradient(to top, rgba(79, 70, 229, 1), transparent)",
          }}
        ></div>
      </div>

      {/* Content Layer */}
      <div className="relative z-10">
          <Navbar
            links={navLinks}
            activeLink="/role-management"
            actions={navActions}
            isDarkMode={isDarkMode}
          />

          <main className="container mx-auto px-4 pt-6 pb-12">
            <div className="text-center mb-16">
              <h1
                className={`text-5xl font-bold ${
                  isDarkMode ? "text-indigo-300" : "text-indigo-500"
                }`}
              >
                Manajemen Role
              </h1>
              <p
                className={`text-lg mt-4 ${
                  isDarkMode ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Pilih role untuk melihat daftar pengguna berdasarkan peran mereka
              </p>
            </div>

            {/* Role Grid Wrapper */}
            <div className={`rounded-2xl p-8 border-2 border-indigo-500 ${
              isDarkMode
                ? "bg-gray-900"
                : "bg-white"
            }`}>
              {/* Department Info for Admin OPD only */}
              {!isAdminKota && (
                <div className={`mb-8 flex items-center justify-center gap-2 px-4 py-3 rounded-lg w-fit mx-auto border-2 border-indigo-500 ${
                  isDarkMode
                    ? "bg-indigo-900/30"
                    : "bg-indigo-100/50"
                }`}>
                  <Building2 className={`h-5 w-5 ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`} />
                  <span className={`font-semibold ${isDarkMode ? "text-indigo-300" : "text-indigo-700"}`}>
                    Departemen: {userDepartment}
                  </span>
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {roles.map((role) => {
                  const roleColors = {
                    pegawai_opd: { light: "from-blue-400 to-blue-600", dark: "from-blue-500 to-blue-700", icon: "text-blue-600" },
                    kasi: { light: "from-purple-400 to-purple-600", dark: "from-purple-500 to-purple-700", icon: "text-purple-600" },
                    kabid: { light: "from-pink-400 to-pink-600", dark: "from-pink-500 to-pink-700", icon: "text-pink-600" },
                    teknisi: { light: "from-green-400 to-green-600", dark: "from-green-500 to-green-700", icon: "text-green-600" },
                    admin_opd: { light: "from-orange-400 to-orange-600", dark: "from-orange-500 to-orange-700", icon: "text-orange-600" },
                  };
                  const colors = roleColors[role] || { light: "from-indigo-400 to-indigo-600", dark: "from-indigo-500 to-indigo-700", icon: "text-indigo-600" };
                  
                  return (
                    <button
                      key={role}
                      onClick={() => handleRoleClick(role)}
                      className={`p-6 rounded-xl shadow-lg transition-colors duration-300 cursor-pointer group hover:bg-opacity-90 border-2 border-indigo-500 ${
                        isDarkMode ? "bg-gray-800 hover:bg-gray-700" : "bg-white hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex flex-col items-center text-center">
                        <div
                          className={`p-4 rounded-full mb-3 bg-gradient-to-br ${
                            isDarkMode ? colors.dark : colors.light
                          } transition-colors duration-300`}
                        >
                          <Users className="h-6 w-6 text-white" />
                        </div>
                        <h3
                          className={`font-bold text-sm transition-colors duration-300 ${
                            isDarkMode ? "text-white group-hover:text-indigo-300" : "text-gray-900 group-hover:text-indigo-600"
                          }`}
                        >
                          {ROLE_DISPLAY_NAMES[role] || role}
                        </h3>
                        <p
                          className={`text-xs mt-2 transition-colors duration-300 ${
                            isDarkMode ? "text-gray-400 group-hover:text-gray-300" : "text-gray-500 group-hover:text-gray-700"
                          }`}
                        >
                          {role}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </main>
      </div>
    </div>
  );
}
