import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { Loader, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";
import TicketDetailModal from "./TicketDetailModal.jsx";
import TicketTable from "../../components/tables/TicketTable.jsx";
import Navbar from "../../components/layout/Navbar.jsx";
import TicketFilters from "../../components/service-desk/TicketFilters.jsx";
import { adaptTicketData } from "../../utils/ticketAdapter.js";
import { filterTickets, sortTickets } from "../../utils/ticketFilters.js";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";
import { useLogout } from "../../hooks/useLogout.js";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

export default function TeknisiTickets() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedTicket, setSelectedTicket] = React.useState(null);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState("");
  const [sortOption, setSortOption] = React.useState("terbaru");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [showEscalations, setShowEscalations] = React.useState(false);
  const [regularTickets, setRegularTickets] = React.useState([]);
  const [escalationTickets, setEscalationTickets] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);
  
  const TICKETS_PER_PAGE = 10;
  const MAX_VISIBLE_PAGES = 5;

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

  const handleLogout = useLogout();

  const handleUnauthorized = React.useCallback(() => {
    navigate("/login");
  }, [navigate]);

  // Fetch tickets and separate regular_tasks and escalations
  const fetchTickets = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("jwt_token");
      if (!token) {
        handleUnauthorized();
        return;
      }

      const response = await axios.get(`${API_BASE_URL}/api/tickets/view`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const { regular_tasks, escalations } = response.data;

      // Process regular_tasks
      let regularIncidents = [];
      let regularRequests = [];
      let regularRenewals = [];
      let regularStaffing = [];
      if (regular_tasks) {
        regularIncidents = regular_tasks.incidents || [];
        regularRequests = regular_tasks.requests || [];
        regularRenewals = regular_tasks.renewals || [];
        regularStaffing = regular_tasks.staffing || [];
      }
      const regularRaw = [...regularIncidents, ...regularRequests, ...regularRenewals, ...regularStaffing];
      const adaptedRegular = regularRaw.map(adaptTicketData).filter(Boolean);
      setRegularTickets(adaptedRegular);

      // Process escalations
      let escalationIncidents = [];
      let escalationRequests = [];
      let escalationRenewals = [];
      let escalationStaffing = [];
      if (escalations) {
        escalationIncidents = escalations.incidents || [];
        escalationRequests = escalations.requests || [];
        escalationRenewals = escalations.renewals || [];
        escalationStaffing = escalations.staffing || [];
      }
      const escalationRaw = [...escalationIncidents, ...escalationRequests, ...escalationRenewals, ...escalationStaffing];
      const adaptedEscalations = escalationRaw.map(adaptTicketData).filter(Boolean);
      setEscalationTickets(adaptedEscalations);

    } catch (err) {
      console.error("Failed to fetch tickets:", err);
      if (err.response?.status === 401) {
        handleUnauthorized();
      } else {
        setError(err.response?.data?.message || "Gagal memuat tiket");
      }
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized]);

  React.useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  // Auto-open ticket detail from URL query parameter
  React.useEffect(() => {
    const ticketParam = searchParams.get("ticket");
    const allTickets = [...regularTickets, ...escalationTickets];
    if (ticketParam && !selectedTicket && allTickets.length > 0) {
      // Check if ticketParam is a UUID (id_ticket) or code
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ticketParam);
      
      let ticketToOpen;
      if (isUUID) {
        // Search by id_ticket
        ticketToOpen = allTickets.find(t => t.id_ticket === ticketParam);
      } else {
        // Search by code
        ticketToOpen = allTickets.find(t => t.code === ticketParam || t.ticketId === ticketParam);
      }
      
      if (ticketToOpen) {
        setSelectedTicket(ticketToOpen);
        setSearchParams({}, { replace: true });
      }
    }
  }, [searchParams, selectedTicket, setSearchParams, regularTickets, escalationTickets]);

  const displayData = showEscalations ? escalationTickets : regularTickets;

  const filteredTickets = React.useMemo(() => {
    const filtered = filterTickets(displayData, {
      searchTerm,
      statusFilter,
      typeFilter,
    });

    return sortTickets(filtered, {
      column: "createdAt",
      order: sortOption === "terbaru" ? "desc" : "asc",
    });
  }, [displayData, searchTerm, statusFilter, typeFilter, sortOption]);

  const totalPages = React.useMemo(() => {
    if (filteredTickets.length === 0) return 1;
    return Math.ceil(filteredTickets.length / TICKETS_PER_PAGE);
  }, [filteredTickets.length]);

  const paginatedTickets = React.useMemo(() => {
    const startIndex = (currentPage - 1) * TICKETS_PER_PAGE;
    return filteredTickets.slice(startIndex, startIndex + TICKETS_PER_PAGE);
  }, [filteredTickets, currentPage]);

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
  }, [searchTerm, statusFilter, typeFilter, sortOption]);

  React.useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handleSortOptionChange = (event) => {
    setSortOption(event.target.value);
  };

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

  const handleOpenModal = (ticket) => {
    setSelectedTicket(ticket);
  };

  const handleCloseModal = () => {
    setSelectedTicket(null);
  };

  const { links: navLinks, actions: navActions } = React.useMemo(
    () => getNavbarVariant("teknisi-service", { 
      onLogout: handleLogout,
      toggleDarkMode,
      isDarkMode
    }),
    [handleLogout, toggleDarkMode, isDarkMode]
  );

  const renderTicketContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center p-8 lg:col-span-2">
          <Loader className={`animate-spin h-12 w-12 ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`} />
          <p className={`ml-4 text-lg ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Memuat tiket...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className={`flex justify-center items-center p-8 lg:col-span-2 border-l-4 ${isDarkMode ? "bg-red-900/30 border-red-400 text-red-300" : "bg-red-100 border-red-500 text-red-700"}`}>
          <AlertCircle className="h-8 w-8 mr-4" />
          <p className="text-lg">{error}</p>
        </div>
      );
    }

    if (filteredTickets.length === 0) {
      return (
        <p className={`text-center lg:col-span-2 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
          Tidak ada tiket yang sesuai dengan filter atau belum ada tiket yang dibuat.
        </p>
      );
    }

    return (
      <>
        <TicketTable
          tickets={paginatedTickets}
          onDetailClick={handleOpenModal}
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
                  ? isDarkMode ? "bg-gray-800 text-indigo-400 border-indigo-600 hover:bg-gray-700" : "bg-white text-indigo-500 border-indigo-200 hover:bg-indigo-50"
                  : isDarkMode ? "bg-gray-700 text-gray-600 border-gray-600 cursor-not-allowed" : "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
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
                      : isDarkMode ? "bg-gray-800 text-indigo-400 border-indigo-600 hover:bg-gray-700" : "bg-white text-indigo-500 border-indigo-200 hover:bg-indigo-50"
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
                  ? isDarkMode ? "bg-gray-800 text-indigo-400 border-indigo-600 hover:bg-gray-700" : "bg-white text-indigo-500 border-indigo-200 hover:bg-indigo-50"
                  : isDarkMode ? "bg-gray-700 text-gray-600 border-gray-600 cursor-not-allowed" : "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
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
    <div className={`font-sans min-h-screen transition-colors duration-500 ${isDarkMode ? "bg-gray-950 text-gray-100" : "bg-gray-100 text-gray-900"}`}>
      <div
        style={{
          backgroundImage: isDarkMode ? "linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('/images/backgrounds/page-bg.png')" : "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "top center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <Navbar
          links={navLinks}
          activeLink="/teknisi/tiket"
          actions={navActions}
          isDarkMode={isDarkMode}
        />

        <main className="container mx-auto px-4 pt-12 pb-12">
          <h1 className={`text-3xl md:text-5xl font-bold mb-8 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
            {showEscalations ? "Tiket Eskalasi" : "Daftar Tiket Teknisi"}
          </h1>
          
          {/* Tab Toggle */}
          <div className="flex gap-2 mb-10">
            <button
              onClick={() => {
                setShowEscalations(false);
                setCurrentPage(1);
              }}
              className={`px-6 py-2 rounded-full text-sm font-semibold transition-colors ${
                !showEscalations
                  ? isDarkMode ? "bg-indigo-600 text-white" : "bg-indigo-500 text-white"
                  : isDarkMode ? "bg-gray-800 text-gray-300 hover:bg-gray-700" : "bg-white text-indigo-500 border-2 border-indigo-500 hover:bg-indigo-50"
              }`}
            >
              Tiket Reguler ({regularTickets.length})
            </button>
            <button
              onClick={() => {
                setShowEscalations(true);
                setCurrentPage(1);
              }}
              className={`px-6 py-2 rounded-full text-sm font-semibold transition-colors ${
                showEscalations
                  ? isDarkMode ? "bg-indigo-600 text-white" : "bg-indigo-500 text-white"
                  : isDarkMode ? "bg-gray-800 text-gray-300 hover:bg-gray-700" : "bg-white text-indigo-500 border-2 border-indigo-500 hover:bg-indigo-50"
              }`}
            >
              Tiket Eskalasi ({escalationTickets.length})
            </button>
          </div>

          <TicketFilters
            searchTerm={searchTerm}
            onSearchTermChange={(event) => setSearchTerm(event.target.value)}
            statusFilter={statusFilter}
            onStatusChange={(event) => setStatusFilter(event.target.value)}
            typeFilter={typeFilter}
            onTypeChange={(event) => setTypeFilter(event.target.value)}
            sortOrder={sortOption}
            onSortOrderChange={handleSortOptionChange}
            searchPlaceholder="Cari berdasarkan judul, nama, atau ID..."
            isDarkMode={isDarkMode}
          />
        </main>
      </div>

      <main className={`w-full pb-12 -mt-6 ${isDarkMode ? "bg-gray-950" : ""}`}>
        {renderTicketContent()}
      </main>

      <TicketDetailModal
        ticket={selectedTicket}
        onClose={handleCloseModal}
        onTicketUpdated={fetchTickets}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}
