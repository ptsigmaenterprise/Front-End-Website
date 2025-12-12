import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Shield, Plus, Edit2, Trash2, Check, X } from "lucide-react";
import Navbar from "../../components/layout/Navbar.jsx";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";
import { useLogout } from "../../hooks/useLogout.js";

export default function AdminKotaKelolaHakAkses() {
  const navigate = useNavigate();
  const handleLogout = useLogout();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  React.useEffect(() => {
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = React.useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  // Mock data untuk demonstrasi
  const [roles, setRoles] = useState([
    {
      id: 1,
      name: "Admin Kota",
      description: "Admin tingkat kota dengan akses penuh",
      permissions: {
        viewDashboard: true,
        manageTikets: true,
        manageUsers: true,
        manageRoles: true,
        viewReports: true,
        manageSLA: true,
      },
    },
    {
      id: 2,
      name: "Admin OPD",
      description: "Admin OPD dengan akses terbatas",
      permissions: {
        viewDashboard: true,
        manageTikets: true,
        manageUsers: false,
        manageRoles: false,
        viewReports: true,
        manageSLA: false,
      },
    },
    {
      id: 3,
      name: "Teknisi",
      description: "Teknisi service desk",
      permissions: {
        viewDashboard: false,
        manageTikets: true,
        manageUsers: false,
        manageRoles: false,
        viewReports: false,
        manageSLA: false,
      },
    },
  ]);

  const { links: navLinks, actions: navActions } = useMemo(
    () => getNavbarVariant("admin-kota", { 
      onLogout: handleLogout,
      toggleDarkMode,
      isDarkMode,
    }),
    [handleLogout, toggleDarkMode, isDarkMode]
  );

  const permissionLabels = {
    viewDashboard: "Lihat Dashboard",
    manageTikets: "Kelola Tiket",
    manageUsers: "Kelola Pengguna",
    manageRoles: "Kelola Role",
    viewReports: "Lihat Laporan",
    manageSLA: "Kelola SLA",
  };

  const handleEdit = (roleId) => {
    alert(`Edit role ${roleId} - Feature coming soon`);
  };

  const handleDelete = (roleId) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus role ini?")) {
      setRoles(roles.filter(r => r.id !== roleId));
    }
  };

  const handleAddRole = () => {
    alert("Tambah role baru - Feature coming soon");
  };

  return (
    <div className={`font-sans min-h-screen transition-colors duration-500 ${isDarkMode ? "bg-gray-950 text-gray-300" : "bg-gray-100 text-gray-900"}`}>
      <div
        className="relative"
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "100%",
          backgroundPosition: "top center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {isDarkMode && <div className="absolute inset-0 bg-black/40" />}
        <div className="relative z-10">
          <Navbar
            links={navLinks}
            activeLink="/admin-kota/kelola-hak-akses"
            actions={navActions}
            isDarkMode={isDarkMode}
          />

          <main className="container mx-auto px-4 pt-12 pb-12">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigate("/admin-kota")}
                  className={`p-2 rounded-lg hover:bg-opacity-80 transition-colors ${
                    isDarkMode
                      ? "bg-gray-800 hover:bg-gray-700 text-indigo-400"
                      : "bg-gray-200 hover:bg-gray-300 text-indigo-600"
                  }`}
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div>
                  <h1 className={`text-4xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-600"}`}>
                    Kelola Hak Akses Global
                  </h1>
                  <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
                    Atur dan kelola hak akses untuk setiap role di sistem
                  </p>
                </div>
              </div>
              <button
                onClick={handleAddRole}
                className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors font-semibold"
              >
                <Plus className="h-5 w-5" />
                Tambah Role
              </button>
            </div>

            {/* Roles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {roles.map((role) => (
                <div
                  key={role.id}
                  className={`rounded-xl p-6 shadow-lg transition-colors ${
                    isDarkMode
                      ? "bg-gray-900 border border-gray-700"
                      : "bg-white border border-gray-200"
                  }`}
                >
                  {/* Role Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-lg ${isDarkMode ? "bg-indigo-900/30" : "bg-indigo-100"}`}>
                        <Shield className={`h-6 w-6 ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`} />
                      </div>
                      <div>
                        <h3 className={`font-bold text-lg ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                          {role.name}
                        </h3>
                        <p className={`text-xs ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                          {role.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Permissions List */}
                  <div className={`space-y-3 mb-6 pb-6 border-b ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
                    {Object.entries(role.permissions).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between">
                        <span className={`text-sm font-medium ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
                          {permissionLabels[key]}
                        </span>
                        {value ? (
                          <Check className="h-5 w-5 text-green-500" />
                        ) : (
                          <X className={`h-5 w-5 ${isDarkMode ? "text-gray-600" : "text-gray-300"}`} />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleEdit(role.id)}
                      className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg font-semibold transition-colors ${
                        isDarkMode
                          ? "bg-indigo-900/30 text-indigo-400 hover:bg-indigo-900/50"
                          : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                      }`}
                    >
                      <Edit2 className="h-4 w-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(role.id)}
                      className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg font-semibold transition-colors ${
                        isDarkMode
                          ? "bg-red-900/30 text-red-400 hover:bg-red-900/50"
                          : "bg-red-50 text-red-600 hover:bg-red-100"
                      }`}
                    >
                      <Trash2 className="h-4 w-4" />
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Empty State */}
            {roles.length === 0 && (
              <div className={`text-center py-12 rounded-xl border-2 border-dashed ${
                isDarkMode ? "border-gray-700 bg-gray-900/50" : "border-gray-300 bg-gray-50"
              }`}>
                <Shield className={`h-12 w-12 mx-auto mb-4 opacity-40`} />
                <p className={`text-lg font-semibold mb-2 ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
                  Tidak ada role yang ditemukan
                </p>
                <button
                  onClick={handleAddRole}
                  className="text-indigo-500 hover:text-indigo-600 font-semibold"
                >
                  Buat role baru
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
