import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Loader,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import EmployeeTable from "../../components/tables/EmployeeTable.jsx";
import EmployeeDetailModal from "../../components/role-management/EmployeeDetailModal.jsx";
import Navbar from "../../components/layout/Navbar.jsx";
import CustomDropdown from "../../components/ui/CustomDropdown.jsx";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";
import { useLogout } from "../../hooks/useLogout.js";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/$/,
  ""
);

const ROLE_DISPLAY_NAMES = {
  pegawai_opd: "Pegawai OPD",
  kasi: "Kepala Seksi",
  kabid: "Kepala Bidang",
  teknisi: "Teknisi",
  masyarakat: "Masyarakat",
  admin_opd: "Admin OPD",
  admin_kota: "Admin Kota",
};

const ITEMS_PER_PAGE = 10;
const MAX_VISIBLE_PAGES = 5;

export default function RoleEmployeeList() {
  const navigate = useNavigate();
  const { role } = useParams();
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

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [layoutKey, setLayoutKey] = useState("admin-opd");
  const [departmentFilter, setDepartmentFilter] = useState("");

  React.useEffect(() => {
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  useEffect(() => {
    const storedRole = localStorage.getItem("user_role");
    setUserRole(storedRole || "");

    if (storedRole === "admin_diskominfo" || storedRole === "admin_kota") {
      setLayoutKey("admin-kota");
    } else {
      setLayoutKey("admin-opd");
    }
  }, []);

  const toggleDarkMode = React.useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  const handleViewEmployee = async (employee) => {
    setSelectedEmployee(null);
    setIsModalOpen(true);
    setIsLoadingDetail(true);

    try {
      const token = localStorage.getItem("jwt_token");
      const apiUrl = `${API_BASE_URL}/api/master-role/detail/${employee.user_id}`;

      const config = token
        ? {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        : undefined;

      const response = await fetch(apiUrl, {
        method: "GET",
        ...config,
      });

      if (!response.ok) {
        throw new Error(
          `Failed to fetch employee details: ${response.statusText}`
        );
      }

      const data = await response.json();

      // Parse skills if it's a string
      let skills = [];
      if (data.data.skills) {
        if (typeof data.data.skills === "string") {
          try {
            skills = JSON.parse(data.data.skills);
          } catch (e) {
            skills = [];
          }
        } else if (Array.isArray(data.data.skills)) {
          skills = data.data.skills;
        }
      }

      setSelectedEmployee({
        ...data.data,
        user_id: employee.user_id,
        skills: skills,
      });
    } catch (err) {
      console.error("Error fetching employee details:", err);
      setSelectedEmployee(employee);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedEmployee(null);
  };

  useEffect(() => {
    const fetchEmployees = async () => {
      setLoading(true);
      setError(null);
      setEmployees([]);

      try {
        const token = localStorage.getItem("jwt_token");
        const apiUrl = `${API_BASE_URL}/api/master-role/list?role=${role}`;

        const config = token
          ? {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          : undefined;

        const response = await fetch(apiUrl, {
          method: "GET",
          ...config,
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch employees: ${response.statusText}`);
        }

        const data = await response.json();
        setEmployees(data.data || []);
      } catch (err) {
        console.error("Error fetching employees:", err);
        setError(err.message || "Gagal memuat data pegawai");
      } finally {
        setLoading(false);
      }
    };

    if (role) {
      fetchEmployees();
    }
  }, [role]);

  const { links: navLinks, actions: navActions } = useMemo(
    () =>
      getNavbarVariant(layoutKey, {
        onLogout: handleLogout,
        toggleDarkMode,
        isDarkMode,
      }),
    [layoutKey, handleLogout, toggleDarkMode, isDarkMode]
  );

  const isAdminKota =
    userRole === "admin_diskominfo" || userRole === "admin_kota";

  const departmentOptions = [
    { value: "", label: "Semua Departemen" },
    { value: "Dinas Komunikasi dan Informatika", label: "Dinas Komunikasi dan Informatika" },
    { value: "Dinas Pemuda dan Olahraga", label: "Dinas Pemuda dan Olahraga" },
  ];

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      // Filter by search term
      const matchesSearch =
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.nip.toLowerCase().includes(searchTerm.toLowerCase());

      // Filter by department (only for admin kota)
      const matchesDepartment =
        !isAdminKota ||
        !departmentFilter ||
        emp.department === departmentFilter ||
        emp.departemen === departmentFilter;

      return matchesSearch && matchesDepartment;
    });
  }, [employees, searchTerm, departmentFilter, isAdminKota]);

  const totalPages = useMemo(() => {
    if (filteredEmployees.length === 0) return 1;
    return Math.ceil(filteredEmployees.length / ITEMS_PER_PAGE);
  }, [filteredEmployees.length]);

  const paginatedEmployees = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredEmployees.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredEmployees, currentPage]);

  const paginationRange = useMemo(() => {
    if (totalPages <= MAX_VISIBLE_PAGES) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const halfRange = Math.floor(MAX_VISIBLE_PAGES / 2);
    let startPage = currentPage - halfRange;
    let endPage = currentPage + halfRange;

    if (startPage < 1) {
      startPage = 1;
      endPage = MAX_VISIBLE_PAGES;
    } else if (endPage > totalPages) {
      endPage = totalPages;
      startPage = totalPages - MAX_VISIBLE_PAGES + 1;
    }

    return Array.from(
      { length: endPage - startPage + 1 },
      (_, index) => startPage + index
    );
  }, [currentPage, totalPages]);

  const canGoPrevious = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handlePreviousPage = () => {
    if (canGoPrevious) {
      setCurrentPage((prev) => Math.max(1, prev - 1));
    }
  };

  const handleNextPage = () => {
    if (canGoNext) {
      setCurrentPage((prev) => Math.min(totalPages, prev + 1));
    }
  };

  const renderEmployeeContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center p-8">
          <Loader
            className={`animate-spin h-12 w-12 ${
              isDarkMode ? "text-indigo-400" : "text-indigo-500"
            }`}
          />
          <p
            className={`ml-4 text-lg ${
              isDarkMode ? "text-gray-400" : "text-gray-600"
            }`}
          >
            Memuat data pegawai...
          </p>
        </div>
      );
    }

    if (error) {
      return (
        <div
          className={`flex justify-center items-center p-8 border-l-4 ${
            isDarkMode
              ? "bg-red-900/30 border-red-400 text-red-300"
              : "bg-red-100 border-red-500 text-red-700"
          }`}
        >
          <AlertCircle className="h-8 w-8 mr-4" />
          <p className="text-lg">{error}</p>
        </div>
      );
    }

    if (filteredEmployees.length === 0) {
      return (
        <div className="flex flex-col justify-center items-center p-8">
          <p
            className={`text-lg ${
              isDarkMode ? "text-gray-400" : "text-gray-600"
            }`}
          >
            Tidak ada data pegawai yang sesuai dengan filter.
          </p>
          <p
            className={`text-sm mt-2 ${
              isDarkMode ? "text-gray-500" : "text-gray-500"
            }`}
          >
            Coba ubah filter departemen atau pencarian.
          </p>
        </div>
      );
    }

    return (
      <>
        <EmployeeTable
          employees={paginatedEmployees}
          onDetailClick={handleViewEmployee}
          isDarkMode={isDarkMode}
        />
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-6 px-4">
            <button
              type="button"
              onClick={handlePreviousPage}
              disabled={!canGoPrevious}
              className={`w-10 h-10 flex items-center justify-center rounded-full border-2 transition-colors ${
                canGoPrevious
                  ? isDarkMode
                    ? "bg-gray-800 text-indigo-400 border-gray-700 hover:bg-gray-700"
                    : "bg-white text-indigo-500 border-indigo-200 hover:bg-indigo-50"
                  : isDarkMode
                  ? "bg-gray-800 text-gray-600 border-gray-700 cursor-not-allowed"
                  : "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
              }`}
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            {paginationRange.map((pageNumber) => {
              const isActive = pageNumber === currentPage;
              return (
                <button
                  key={`page-${pageNumber}`}
                  type="button"
                  onClick={() => setCurrentPage(pageNumber)}
                  className={`w-10 h-10 rounded-full border-2 font-semibold transition-colors ${
                    isActive
                      ? isDarkMode
                        ? "bg-indigo-500 text-white border-indigo-500"
                        : "bg-indigo-500 text-white border-indigo-500"
                      : isDarkMode
                      ? "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700"
                      : "bg-white text-indigo-500 border-indigo-200 hover:bg-indigo-50"
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleNextPage}
              disabled={!canGoNext}
              className={`w-10 h-10 flex items-center justify-center rounded-full border-2 transition-colors ${
                canGoNext
                  ? isDarkMode
                    ? "bg-gray-800 text-indigo-400 border-gray-700 hover:bg-gray-700"
                    : "bg-white text-indigo-500 border-indigo-200 hover:bg-indigo-50"
                  : isDarkMode
                  ? "bg-gray-800 text-gray-600 border-gray-700 cursor-not-allowed"
                  : "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
              }`}
              aria-label="Halaman selanjutnya"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </>
    );
  };

  return (
    <div
      className={`font-sans min-h-screen transition-colors duration-500 ${
        isDarkMode ? "bg-gray-950 text-gray-300" : "bg-gray-100 text-gray-900"
      }`}
    >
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
            activeLink="/role-management"
            actions={navActions}
            isDarkMode={isDarkMode}
          />

          <main className="container mx-auto px-4 pt-12 pb-12">
            <div className="flex items-center justify-center gap-4 mb-8 relative">
              <button
                onClick={() => navigate("/role-management")}
                className={`absolute left-0 flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-opacity-80 transition-colors ${
                  isDarkMode
                    ? "bg-gray-800 hover:bg-gray-700 text-indigo-400"
                    : "bg-gray-200 hover:bg-gray-300 text-indigo-600"
                }`}
              >
                <ArrowLeft className="h-5 w-5" />
                <span className="text-sm font-semibold">Kembali</span>
              </button>
              <h1
                className={`text-5xl font-bold ${
                  isDarkMode ? "text-indigo-300" : "text-indigo-500"
                }`}
              >
                {ROLE_DISPLAY_NAMES[role] || role}
              </h1>
            </div>

            {/* Search & Filter Bar */}
            <div className="flex flex-wrap gap-4 justify-center items-center mb-6">
              {/* Search */}
              <div className="relative w-[300px]">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                  }}
                  placeholder="Cari nama, email, atau NIP..."
                  className={`w-full py-1.5 pl-10 pr-4 text-sm rounded-full border-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-300 ${
                    isDarkMode
                      ? "bg-gray-900 text-white placeholder-gray-400 border-indigo-500"
                      : "bg-white text-gray-700 placeholder-gray-500 border-indigo-500"
                  }`}
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2">
                  <Search
                    className={`h-5 w-5 ${
                      isDarkMode ? "text-indigo-300" : "text-indigo-500"
                    }`}
                  />
                </span>
              </div>

              {/* Department Filter (Admin Kota only) */}
              {isAdminKota && (
                <div className="w-auto">
                  <CustomDropdown
                    label="Departemen"
                    value={departmentFilter}
                    options={departmentOptions}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                    size="short"
                    isDarkMode={isDarkMode}
                  />
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      <main className="pb-12 w-full">{renderEmployeeContent()}</main>

      {/* Employee Detail Modal */}
      <EmployeeDetailModal
        open={isModalOpen}
        employee={selectedEmployee}
        onClose={handleCloseModal}
        isDarkMode={isDarkMode}
        isLoading={isLoadingDetail}
      />
    </div>
  );
}
