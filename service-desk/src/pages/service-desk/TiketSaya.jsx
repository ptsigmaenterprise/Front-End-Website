import React, { useCallback, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Loader, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { createPortal } from "react-dom";
import axios from "axios";
import TicketTable from "../../components/tables/TicketTable.jsx";
import Navbar from "../../components/layout/Navbar.jsx";
import TicketFilters from "../../components/service-desk/TicketFilters.jsx";
import MasyarakatTicketDetail from "../../components/service-desk/details/MasyarakatTicketDetail.jsx";
import { useMyTickets } from "../../hooks/useTickets.js";
import { filterTickets, sortTickets } from "../../utils/ticketFilters.js";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

// Adapter for detail ticket response
const adaptTicketDetailResponse = (data) => {
  if (!data) return null;

  const statusLabel = data.status_ticket || "Tidak Diketahui";
  const statusMap = {
    Pengajuan: "OPEN",
    Diajukan: "OPEN",
    Proses: "IN_PROGRESS",
    Validasi: "IN_PROGRESS",
    Selesai: "RESOLVED",
    Ditutup: "CLOSED",
    Ditolak: "REJECTED",
    Eskalasi: "ESKALASI",
    Ditinjau: "DITINJAU",
    "Buka Kembali": "BUKA KEMBALI",
  };
  const normalizedStatus = statusMap[statusLabel] || "OPEN";

  // Handle asset array from API - support multiple assets
  let assetData = null;
  if (data.asset && Array.isArray(data.asset) && data.asset.length > 0) {
    // Map all assets with nested structure support
    assetData = data.asset.map(assetItem => {
      const asset = assetItem.asset || assetItem;
      return {
        name: asset.name,
        asset_id: asset.asset_id || assetItem.asset_id,
        category: asset.category,
        department: asset.department,
        sub_category: asset.sub_category,
        serial_number: asset.serial_number,
      };
    });
    // If only one asset, return as single object for backward compatibility
    if (assetData.length === 1) {
      assetData = assetData[0];
    }
  }

  return {
    type: data.type || "incident",
    title: data.title,
    date: data.date || data.created_at,
    name: data.reporter?.name || "Tidak diketahui",
    ticketId: data.code,
    id_ticket: data.id_ticket,
    phone: data.reporter?.phone || "Tidak tersedia",
    email: data.reporter?.email || "Tidak tersedia",
    address: data.location || "Lokasi Tidak Tersedia",
    status: normalizedStatus,
    displayStatus: statusLabel,
    description: data.description,
    category: data.category || "Umum",
    attachmentUrl: data.attachments?.[0]?.url || data.attachments?.[0] || null,
    urgency: data.urgency || "Low",
    impact: data.impact || "Low",
    priority: data.severity || data.priority || "Low",
    technician: data.teknisi?.name || data.schedule?.name_teknisi || "Belum ditugaskan",
    is_survey_filled: data.is_survey_filled || false,
    note: data.note_ticket || null,
    asset: assetData,
    hr_name: data.hr_name || null,
    _original: data,
  };
};

const decodeJWT = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
};

export default function TiketSaya() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedTicket, setSelectedTicket] = React.useState(null);
  const [detailedTicket, setDetailedTicket] = React.useState(null);
  const [loadingDetail, setLoadingDetail] = React.useState(false);
  const [detailError, setDetailError] = React.useState(null);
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

  useEffect(() => {
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  const TICKETS_PER_PAGE = 10;
  const MAX_VISIBLE_PAGES = 5;

  const handleUnauthorized = React.useCallback(() => {
    navigate("/login");
  }, [navigate]);

  const { tickets, loading, error, refetch } = useMyTickets({
    onUnauthorized: handleUnauthorized,
  });

  // Auto-open ticket detail from URL query parameter
  React.useEffect(() => {
    const ticketParam = searchParams.get("ticket");
    if (ticketParam && !selectedTicket && !loadingDetail && tickets.length > 0) {
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ticketParam);
      
      let ticketToOpen;
      if (isUUID) {
        ticketToOpen = tickets.find(t => t.id_ticket === ticketParam);
      } else {
        ticketToOpen = tickets.find(t => t.code === ticketParam || t.ticketId === ticketParam);
      }
      
      if (ticketToOpen) {
        handleOpenModal(ticketToOpen);
        setSearchParams({}, { replace: true });
      }
    }
  }, [searchParams, selectedTicket, loadingDetail, tickets]);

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

  const handleOpenModal = async (ticket) => {
    setSelectedTicket(ticket);
    setLoadingDetail(true);
    setDetailError(null);
    setDetailedTicket(null);

    try {
      const token = localStorage.getItem("jwt_token");
      const ticketCode = ticket.code || ticket.ticketId;
      
      if (!ticketCode) {
        throw new Error("Kode tiket tidak ditemukan");
      }

      const endpoint = token 
        ? `${API_BASE_URL}/api/tickets/detail/${encodeURIComponent(ticketCode)}`
        : `${API_BASE_URL}/tickets/detail/${encodeURIComponent(ticketCode)}`;
      
      const config = token ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      } : undefined;

      const response = await axios.get(endpoint, config);
      const data = response.data?.data || response.data;
      
      const adaptedData = adaptTicketDetailResponse(data);
      setDetailedTicket(adaptedData);
    } catch (error) {
      console.error("Failed to fetch ticket details:", error);
      setDetailError(error.message || "Gagal memuat detail tiket");
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleCloseModal = () => {
    setSelectedTicket(null);
    setDetailedTicket(null);
    setDetailError(null);
    // Refetch ticket list to get updated data
    refetch();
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
    () => getNavbarVariant("bidang", {
      toggleDarkMode,
      isDarkMode
    }),
    [toggleDarkMode, isDarkMode]
  );

  const renderTicketContent = () => {
    if (loading) {
      return (
        <div className={`flex justify-center items-center p-8 lg:col-span-2 ${isDarkMode ? "bg-gray-900" : "bg-white"}`}>
          <Loader className="animate-spin h-12 w-12 text-indigo-500" />
          <p className={`ml-4 text-lg ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Memuat tiket...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className={`flex justify-center items-center p-8 lg:col-span-2 border-l-4 rounded ${isDarkMode ? "bg-red-900/20 border-red-800 text-red-400" : "bg-red-100 border-red-500 text-red-700"}`}>
          <AlertCircle className="h-8 w-8 mr-4" />
          <p className="text-lg">{error}</p>
        </div>
      );
    }

    if (filteredTickets.length === 0) {
      return (
        <p className={`text-center lg:col-span-2 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
          {tickets.length === 0 
            ? "Anda belum memiliki tiket. Silakan buat tiket baru."
            : "Tidak ada tiket yang sesuai dengan filter."}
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
          activeLink="/bidang/tiket-saya"
          actions={navActions}
          isDarkMode={isDarkMode}
        />

        <main className="container mx-auto px-4 pt-12 pb-12">
          <div className="text-center mb-8">
            <h1 className={`text-3xl md:text-5xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
              Tiket Saya
            </h1>
            <p className={`mt-2 text-sm ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
              Menampilkan tiket yang Anda buat
            </p>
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
            typeOptionsVariant="tiketSaya"
            isDarkMode={isDarkMode}
          />
        </main>
      </div>

      <main className={`pb-12 ${isDarkMode ? "bg-gray-950" : ""}`}>
        {renderTicketContent()}
      </main>

      {selectedTicket && createPortal(
        <div
          className={`fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex ${loadingDetail ? "items-center" : "items-start"} justify-center p-4 overflow-y-auto`}
          onClick={handleCloseModal}
        >
          {loadingDetail ? (
            <div className="flex items-center justify-center">
              <Loader className="animate-spin h-16 w-16 text-white" />
            </div>
          ) : detailError ? (
            <div
              className={`border px-4 py-3 rounded-lg relative text-center ${
                isDarkMode
                  ? "bg-red-900/30 border-red-400 text-red-300"
                  : "bg-red-100 border-red-400 text-red-700"
              }`}
            >
              <AlertCircle className="inline-block mr-2" />
              <strong className="font-bold">Error!</strong>
              <span className="block sm:inline"> {detailError}</span>
            </div>
          ) : detailedTicket ? (
            <MasyarakatTicketDetail
              ticketData={detailedTicket}
              onClose={handleCloseModal}
              isDarkMode={isDarkMode}
              onTicketUpdated={() => {
                // Refetch detail to get updated data
                if (selectedTicket) {
                  handleOpenModal(selectedTicket);
                }
                // Also refetch list
                refetch();
              }}
            />
          ) : null}
        </div>,
        document.body
      )}
    </div>
  );
}
