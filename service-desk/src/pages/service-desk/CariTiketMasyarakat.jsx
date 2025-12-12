import React, { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { adaptTicketData } from "../../utils/ticketAdapter.js";
import { Loader, AlertCircle, Search, Sun, Moon } from "lucide-react";
import TicketDetailModal from "./TicketDetailModal.jsx";
import TicketCard from "./TicketCard.jsx";
import Navbar from "../../components/layout/Navbar.jsx";
import { getNavbarVariant, DEFAULT_LAYOUT } from "../../data/navbarVariants.jsx";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/$/,
  ""
);

export default function CariTiketMasyarakat() {
  const [searchParams] = useSearchParams();
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [foundTicket, setFoundTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const initialSearchDone = useRef(false);

  // Dark Mode Logic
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
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  const handleOpenModal = (ticket) => {
    setSelectedTicket(ticket);
  };

  const handleCloseModal = () => {
    setSelectedTicket(null);
  };

  const searchTicketById = useCallback(async (ticketId) => {
    if (!ticketId) {
      setError("Silakan masukkan ID tiket Anda.");
      setFoundTicket(null);
      setSearched(true);
      return;
    }

    if (!API_BASE_URL) {
      setError(
        "Konfigurasi API tidak ditemukan. Silakan hubungi administrator."
      );
      setFoundTicket(null);
      setSearched(true);
      return;
    }

    setLoading(true);
    setError("");
    setFoundTicket(null);
    setSearched(true);

    try {
      const apiUrl = `${API_BASE_URL}/tickets/search/${encodeURIComponent(
        ticketId
      )}`;

      const response = await fetch(apiUrl);

      if (!response.ok) {
        if (response.status === 404) {
          setError(`Tiket dengan ID "${ticketId}" tidak ditemukan.`);
        } else {
          throw new Error(
            `Request failed with status code ${response.status}: ${response.statusText}`
          );
        }
        setFoundTicket(null);
      } else {
        const responseData = await response.json();
        const rawTicket = Array.isArray(responseData?.data)
          ? responseData.data[0]
          : responseData?.data || responseData;

        if (!rawTicket) {
          setFoundTicket(null);
          setError(
            `Data tiket tidak ditemukan dalam respons untuk ID "${ticketId}".`
          );
          return;
        }

        const adaptedTicket = adaptTicketData(rawTicket);
        if (!adaptedTicket) {
          setError(
            "Data tiket yang diterima tidak dapat diproses. Silakan coba lagi."
          );
          setFoundTicket(null);
          return;
        }
        setFoundTicket(adaptedTicket);
      }
    } catch (err) {
      console.error("Error searching for ticket:", err);
      const message =
        err?.message?.includes("Failed to fetch") ||
        err?.message?.includes("NetworkError")
          ? "Gagal terhubung ke server. Silakan periksa koneksi Anda dan coba lagi."
          : err.message ||
            "Terjadi kesalahan saat mencari tiket. Silakan coba lagi.";
      setError(message);
      setFoundTicket(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmedSearchTerm = searchTerm.trim();
    searchTicketById(trimmedSearchTerm);
  };

  // Auto-search when id query param is present
  useEffect(() => {
    const ticketIdFromUrl = searchParams.get("id");
    if (ticketIdFromUrl && !initialSearchDone.current) {
      initialSearchDone.current = true;
      setSearchTerm(ticketIdFromUrl);
      searchTicketById(ticketIdFromUrl);
    }
  }, [searchParams, searchTicketById]);

  const { links, actions } = React.useMemo(() => {
      return getNavbarVariant(DEFAULT_LAYOUT, {
        toggleDarkMode,
        isDarkMode
      });
    }, [toggleDarkMode, isDarkMode]);

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center p-8">
          <Loader
            className={`animate-spin h-10 w-10 ${
              isDarkMode ? "text-indigo-400" : "text-indigo-500"
            }`}
          />
          <p className="ml-4 text-lg">Mencari tiket...</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="flex justify-center items-center p-6 bg-red-100 dark:bg-red-900/20 border-l-4 border-red-500 text-red-700 dark:text-red-300 rounded-r-lg">
          <AlertCircle className="h-8 w-8 mr-4" />
          <p className="text-lg">{error}</p>
        </div>
      );
    }
    if (!searched) {
      return (
        <p className="text-center text-gray-500 dark:text-gray-400 py-8">
          Masukkan ID tiket untuk memulai pencarian.
        </p>
      );
    }
    if (!foundTicket) {
      return (
        <p className="text-center text-gray-500 dark:text-gray-400 py-8">
          Tiket dengan ID yang Anda masukkan tidak ditemukan.
        </p>
      );
    }
    return (
      <TicketCard
        ticket={foundTicket}
        onDetailClick={handleOpenModal}
        isDarkMode={isDarkMode}
      />
    );
  };

  return (
    <div
      className={`font-sans min-h-screen flex flex-col transition-colors duration-500 ${
        isDarkMode ? "bg-gray-950 text-gray-100" : "bg-gray-50 text-gray-900"
      }`}
    >
      <div
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center top",
          backgroundRepeat: "no-repeat",
        }}
        className={isDarkMode ? "dark-mode-bg" : ""}
      >
        <Navbar
          links={links}
          activeLink="/cari-tiket"
          actions={actions}
          isDarkMode={isDarkMode}
        />
        <main className="container mx-auto px-4 pt-12 pb-12">
          <div className="text-center mb-8">
            <h1
              className={`text-3xl md:text-5xl font-bold ${
                isDarkMode ? "text-indigo-300" : "text-indigo-600"
              }`}
            >
              Cari Tiket Anda
            </h1>
            <p
              className={`mt-4 text-base md:text-lg max-w-2xl mx-auto ${
                isDarkMode ? "text-gray-400" : "text-gray-600"
              }`}
            >
              Lacak status dan lihat detail laporan Anda secara real-time.
            </p>
          </div>
          <form onSubmit={handleSearch} className="max-w-xl mx-auto mt-8">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Search className="h-5 w-5 text-indigo-500" />
              </span>
              <input
                id="search-ticket"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Masukkan ID Tiket..."
                className={`w-full pl-10 pr-20 md:pr-24 py-2.5 border rounded-full shadow-sm transition-colors text-sm focus:outline-none focus:ring-2 hover:ring-2 ${
                  isDarkMode
                    ? "bg-gray-900 text-white placeholder-gray-400 border-indigo-500 focus:ring-indigo-500 hover:ring-indigo-500 focus:bg-gray-900"
                    : "bg-white text-gray-900 placeholder-gray-500 border-indigo-500 focus:ring-indigo-600 hover:ring-indigo-600 focus:bg-white"
                }`}
              />
              <button
                type="submit"
                className={`absolute inset-y-1 right-1 flex items-center px-4 rounded-full font-semibold text-sm transition-colors ${
                  isDarkMode
                    ? "bg-indigo-600 text-white hover:bg-indigo-500"
                    : "bg-indigo-500 text-white hover:bg-indigo-600"
                }`}
              >
                Cari
              </button>
            </div>
          </form>
        </main>
      </div>

      <div className="container mx-auto px-4 pt-8 flex-grow">
        <div className="max-w-2xl mx-auto">{renderContent()}</div>
      </div>

      {selectedTicket && (
        <TicketDetailModal
          ticket={selectedTicket}
          onClose={handleCloseModal}
          isDarkMode={isDarkMode}
        />
      )}
    </div>
  );
}
