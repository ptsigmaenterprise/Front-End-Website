import React from "react";
import { useSearchParams } from "react-router-dom";
import { Loader, AlertCircle } from "lucide-react";
import Navbar from "../../components/layout/Navbar.jsx";
import TicketFilters from "../../components/service-desk/TicketFilters.jsx";
import TicketCard from "./TicketCard.jsx";
import TicketDetailModal from "./TicketDetailModal.jsx";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";
import { useMyTickets } from "../../hooks/useTickets.js";
import { filterTickets } from "../../utils/ticketFilters.js";
import { useLogout } from "../../hooks/useLogout.js";

export default function TiketSayaOPD() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedTicket, setSelectedTicket] = React.useState(null);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState("terbaru");
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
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

  const handleLogout = useLogout();

  const { links, actions } = React.useMemo(
    () =>
      getNavbarVariant("opd", {
        onLogout: handleLogout,
        toggleDarkMode,
        isDarkMode,
      }),
    [handleLogout, toggleDarkMode, isDarkMode]
  );

  const { tickets, loading, error } = useMyTickets({
    onUnauthorized: handleLogout,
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

  const filteredTickets = React.useMemo(
    () =>
      filterTickets(tickets, {
        searchTerm,
        statusFilter,
        typeFilter,
      }),
    [tickets, searchTerm, statusFilter, typeFilter]
  );

  const sortedAndFilteredTickets = React.useMemo(() => {
    const sorted = [...filteredTickets];
    sorted.sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      if (sortOrder === "terlama") {
        return dateA - dateB;
      }
      return dateB - dateA; // Default to newest
    });
    return sorted;
  }, [filteredTickets, sortOrder]);

  const handleOpenModal = (ticket) => {
    setSelectedTicket(ticket);
  };

  const handleCloseModal = () => {
    setSelectedTicket(null);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center p-8 lg:col-span-2">
          <Loader className={`animate-spin h-12 w-12 ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`} />
          <p className={`ml-4 text-lg ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>Memuat tiket...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className={`flex justify-center items-center p-8 lg:col-span-2 border-l-4 ${
          isDarkMode ? "bg-red-900/30 border-red-400 text-red-300" : "bg-red-100 border-red-500 text-red-700"
        }`}>
          <AlertCircle className="h-8 w-8 mr-4" />
          <p className="text-lg">{error}</p>
        </div>
      );
    }

    if (sortedAndFilteredTickets.length === 0) {
      return (
        <p className={`text-center lg:col-span-2 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
          Tidak ada tiket yang sesuai dengan filter atau belum ada tiket yang
          dibuat.
        </p>
      );
    }

    return sortedAndFilteredTickets.map((ticket) => (
      <TicketCard
        key={ticket.ticketId}
        ticket={ticket}
        onDetailClick={handleOpenModal}
        isDarkMode={isDarkMode}
      />
    ));
  };

  return (
    <div className={`font-sans min-h-screen transition-colors duration-500 ${
      isDarkMode ? "bg-gray-950 text-gray-100" : "bg-gray-100 text-gray-900"
    }`}>
      <div
        className="relative"
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center top",
          backgroundRepeat: "no-repeat",
        }}
      >
        {isDarkMode && (
          <div className="absolute inset-0 bg-black/40 pointer-events-none" />
        )}
        
        <Navbar links={links} activeLink="/opd/tiket-saya" actions={actions} isDarkMode={isDarkMode} />
        
        <main className="container mx-auto px-4 pt-12 pb-12">
          <div className="text-center mb-8">
            <h1 className={`text-3xl md:text-5xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>Tiket Saya</h1>
          </div>
          <TicketFilters
            searchTerm={searchTerm}
            onSearchTermChange={(event) => setSearchTerm(event.target.value)}
            statusFilter={statusFilter}
            onStatusChange={(event) => setStatusFilter(event.target.value)}
            typeFilter={typeFilter}
            onTypeChange={(event) => setTypeFilter(event.target.value)}
            sortOrder={sortOrder}
            onSortOrderChange={(event) => setSortOrder(event.target.value)}
            typeOptionsVariant="tiketSaya"
            isDarkMode={isDarkMode}
          />
        </main>
      </div>

      <main className="container mx-auto px-4 pb-16 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {renderContent()}
        </div>
      </main>

      <TicketDetailModal
        ticket={selectedTicket}
        onClose={handleCloseModal}
        canEdit={false}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}
