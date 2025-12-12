import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Loader, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";
import TicketDetailModal from "./TicketDetailModal.jsx";
import TicketTable from "../../components/tables/TicketTable.jsx";
import Navbar from "../../components/layout/Navbar.jsx";
import TicketFilters from "../../components/service-desk/TicketFilters.jsx";
import { useTickets } from "../../hooks/useTickets.js";
import { useLogout } from "../../hooks/useLogout.js";
import { filterTickets, sortTickets } from "../../utils/ticketFilters.js";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";

export default function ManajemenTiketSeksi() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const handleLogout = useLogout();
  const [selectedTicket, setSelectedTicket] = React.useState(null);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState("");
  const [sortOption, setSortOption] = React.useState("terbaru"); // 'terbaru' or 'terlama'
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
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

  const handleUnauthorized = React.useCallback(() => {
    navigate("/login");
  }, [navigate]);

  const { tickets, loading, error, refetch } = useTickets({
    onUnauthorized: handleUnauthorized,
  });

  // Auto-open ticket detail from URL query parameter
  React.useEffect(() => {
    const ticketParam = searchParams.get("ticket");
    if (ticketParam && !selectedTicket && tickets.length > 0) {
      // Check if ticketParam is a UUID (id_ticket) or code
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ticketParam);
      
      let ticketToOpen;
      if (isUUID) {
        // Search by id_ticket
        ticketToOpen = tickets.find(t => t.id_ticket === ticketParam);
      } else {
        // Search by code
        ticketToOpen = tickets.find(t => t.code === ticketParam || t.ticketId === ticketParam);
      }
      
      if (ticketToOpen) {
        setSelectedTicket(ticketToOpen);
        setSearchParams({}, { replace: true });
      }
    }
  }, [searchParams, selectedTicket, setSearchParams, tickets]);

  const filteredTickets = React.useMemo(() => {
    const filtered = filterTickets(tickets, {
      searchTerm,
      statusFilter,
      typeFilter,
    });

    return sortTickets(filtered, {
      column: "createdAt",
      order: sortOption === "terbaru" ? "desc" : "asc",
    });
  }, [tickets, searchTerm, statusFilter, typeFilter, sortOption]);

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

  const handleOpenModal = (ticket) => {
    setSelectedTicket(ticket);
  };

  const handleCloseModal = () => {
    setSelectedTicket(null);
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

  const { links: navLinks, actions: navActions } = React.useMemo(
    () =>
      getNavbarVariant("seksi", {
        onLogout: handleLogout,
        toggleDarkMode,
        isDarkMode,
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
          Tidak ada tiket yang sesuai dengan filter atau belum ada tiket yang
          dibuat.
        </p>
      );
    }

    return (
      <>
        <TicketTable tickets={paginatedTickets} onDetailClick={handleOpenModal} isDarkMode={isDarkMode} />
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
                      ? isDarkMode ? "bg-indigo-500 text-white border-indigo-500" : "bg-indigo-500 text-white border-indigo-500"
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
          backgroundSize: "cover",
          backgroundPosition: "top center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <Navbar
          links={navLinks}
          activeLink="/seksi/tiket"
          actions={navActions}
          isDarkMode={isDarkMode}
        />

        <main className="container mx-auto px-4 pt-12 pb-12">
          <div className="text-center mb-8">
            <h1 className={`text-3xl md:text-5xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
              Manajemen Tiket Seksi
            </h1>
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
            isDarkMode={isDarkMode}
          />
        </main>
      </div>

      <main className="pb-12">
        {renderTicketContent()}
      </main>

      <TicketDetailModal
        ticket={selectedTicket}
        onClose={handleCloseModal}
        onTicketUpdated={refetch}
        canEdit={true}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}
