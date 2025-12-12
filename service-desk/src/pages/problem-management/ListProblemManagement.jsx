import React from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar.jsx";
import ProblemManagementTable from "../../components/tables/ProblemManagementTable.jsx";
import ResponsePopup from "../../components/ui/ResponsePopup.jsx";
import CustomDropdown from "../../components/ui/CustomDropdown.jsx";
import { getProblemList } from "../../services/problemService.js";
import {
  DEFAULT_LAYOUT,
  getNavbarVariant,
} from "../../data/navbarVariants.jsx";
import { useLogout } from "../../hooks/useLogout.js";
import { resolveLayoutFromRole } from "../../data/roleLayoutMap.js";

export default function ListProblemManagement() {
  const navigate = useNavigate();
  const [problems, setProblems] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState("newest");
  const [showPopup, setShowPopup] = React.useState(false);
  const [popupData, setPopupData] = React.useState({});
  const [layoutKey, setLayoutKey] = React.useState(DEFAULT_LAYOUT);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const ITEMS_PER_PAGE = 10;
  const MAX_VISIBLE_PAGES = 5;

  const handleLogout = useLogout();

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

  React.useEffect(() => {
    const storedRole = localStorage.getItem("user_role");
    setLayoutKey(resolveLayoutFromRole(storedRole));
  }, []);

  React.useEffect(() => {
    const fetchProblems = async () => {
      try {
        setLoading(true);
        const response = await getProblemList();
        setProblems(response.data || []);
      } catch (err) {
        setError(err.message || "Gagal memuat data Problem.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProblems();
  }, []);

  const { links, actions } = React.useMemo(
    () =>
      getNavbarVariant(layoutKey, {
        onLogout: handleLogout,
        toggleDarkMode,
        isDarkMode,
      }),
    [layoutKey, handleLogout, toggleDarkMode, isDarkMode]
  );

  const statusOptions = React.useMemo(() => {
    const uniqueStatuses = Array.from(
      new Set(problems.map((p) => p.status))
    );
    return [
      { value: "", label: "Semua Status" },
      ...uniqueStatuses.map((status) => ({
        value: status,
        label: status,
      })),
    ];
  }, [problems]);

  const sortOptions = [
    { value: "newest", label: "Terbaru" },
    { value: "oldest", label: "Terlama" },
  ];

  const filteredProblems = React.useMemo(() => {
    const filtered = problems.filter((problem) => {
      const lowerSearch = searchTerm.toLowerCase();
      const matchesSearch =
        (problem.problem_code &&
          problem.problem_code.toLowerCase().includes(lowerSearch)) ||
        (problem.problem_title &&
          problem.problem_title.toLowerCase().includes(lowerSearch));
      const matchesStatus =
        !statusFilter ||
        (problem.status &&
          problem.status.toLowerCase() === statusFilter.toLowerCase());

      return matchesSearch && matchesStatus;
    });

    return filtered.sort((a, b) => {
      const dateA = new Date(a.created_at);
      const dateB = new Date(b.created_at);
      if (sortOrder === "newest") {
        return dateB - dateA;
      } else {
        return dateA - dateB;
      }
    });
  }, [problems, searchTerm, statusFilter, sortOrder]);

  const totalPages = React.useMemo(() => {
    if (filteredProblems.length === 0) return 1;
    return Math.ceil(filteredProblems.length / ITEMS_PER_PAGE);
  }, [filteredProblems.length]);

  const paginatedProblems = React.useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProblems.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProblems, currentPage]);

  const paginationRange = React.useMemo(() => {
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

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  React.useEffect(() => {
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

  const handleViewProblem = (problem) => {
    navigate(`/problem-management/${problem.id_problem}`);
  };

  const handleClosePopup = () => {
    setShowPopup(false);
    setPopupData({});
  };

  const renderProblemContent = () => {
    if (loading) {
      return (
        <div className={`flex flex-col items-center justify-center min-h-[180px] ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
          <div className={`mx-auto h-8 w-8 animate-spin rounded-full border-4 ${isDarkMode ? "border-indigo-800 border-t-indigo-400" : "border-indigo-200 border-t-indigo-500"}`}></div>
          <p className="mt-2">Memuat data Problem...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className={`flex items-center justify-center min-h-[180px] ${isDarkMode ? "text-red-400" : "text-red-500"}`}>
          <p className="text-center">Terjadi kesalahan: {error}</p>
        </div>
      );
    }

    if (filteredProblems.length === 0) {
      return (
        <p className={`text-center py-8 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
          Tidak ada Problem yang sesuai dengan filter atau data belum tersedia.
        </p>
      );
    }

    return (
      <>
        <ProblemManagementTable problems={paginatedProblems} onView={handleViewProblem} isDarkMode={isDarkMode} />
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-6">
            <button
              type="button"
              onClick={handlePreviousPage}
              disabled={!canGoPrevious}
              className={`w-10 h-10 flex items-center justify-center rounded-full border-2 transition-colors ${
                canGoPrevious
                  ? isDarkMode ? "bg-gray-800 text-indigo-400 border-gray-700 hover:bg-gray-700" : "bg-white text-indigo-500 border-indigo-200 hover:bg-indigo-50"
                  : isDarkMode ? "bg-gray-800 text-gray-600 border-gray-700 cursor-not-allowed" : "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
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
                      ? "bg-indigo-500 text-white border-indigo-500"
                      : isDarkMode ? "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700" : "bg-white text-indigo-500 border-indigo-200 hover:bg-indigo-50"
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
                  ? isDarkMode ? "bg-gray-800 text-indigo-400 border-gray-700 hover:bg-gray-700" : "bg-white text-indigo-500 border-indigo-200 hover:bg-indigo-50"
                  : isDarkMode ? "bg-gray-800 text-gray-600 border-gray-700 cursor-not-allowed" : "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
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
          <Navbar links={links} activeLink="/problem-management" actions={actions} isDarkMode={isDarkMode} />

          <main className="container mx-auto px-4 pt-12 pb-4 space-y-6">
            <div className="text-center">
              <h1 className={`text-5xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>Problem Management</h1>
            </div>

            <div className="pt-10 space-y-4">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex flex-wrap gap-4 items-center justify-center">
                  <div className="relative w-[350px]">
                    <input
                      type="text"
                      placeholder="Cari berdasarkan kode atau judul..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className={`w-full py-1.5 pl-10 pr-4 text-sm rounded-full border-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-300 ${
                        isDarkMode
                          ? "bg-gray-900 text-white placeholder-gray-400 border-indigo-500"
                          : "bg-white text-gray-700 placeholder-gray-500 border-indigo-500"
                      }`}
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2">
                      <Search className={`h-5 w-5 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`} />
                    </span>
                  </div>
                  <div className="w-auto min-w-[180px]">
                    <CustomDropdown
                      label="Status"
                      value={statusFilter}
                      options={statusOptions}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      size="short"
                      isDarkMode={isDarkMode}
                    />
                  </div>
                  <div className="w-auto min-w-[180px]">
                    <CustomDropdown
                      label="Urutkan"
                      value={sortOrder}
                      options={sortOptions}
                      onChange={(e) => setSortOrder(e.target.value)}
                      size="short"
                      isDarkMode={isDarkMode}
                    />
                  </div>
                </div>

              </div>
            </div>
          </main>
        </div>
      </div>

      <main className="w-full px-0 pb-12 space-y-6">
        {renderProblemContent()}
      </main>

      {showPopup && (
        <ResponsePopup
          {...popupData}
          onClose={handleClosePopup}
          isDarkMode={isDarkMode}
        />
      )}
    </div>
  );
}
