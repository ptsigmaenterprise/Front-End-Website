import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar.jsx";
import {
  Download,
  ClipboardList,
  Ticket,
  Loader2,
  CheckCircle,
  FileText,
} from "lucide-react";
import * as XLSX from "xlsx";
import { exportAdminOPDToPDF } from "../../utils/pdfExport.js";
import DashboardStatCard from "../../components/ui/DashboardStatCard.jsx";
import ChartCard from "../../components/ui/ChartCard.jsx";
import FilterDropdown from "../../components/ui/FilterDropdown.jsx";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";
import { buildMonthOptions, buildYearOptions } from "../../data/filterOptions.js";
import { useLogout } from "../../hooks/useLogout.js";
import { useAdminOPDDashboard } from "../../hooks/useAdminOPDDashboard.js";

const YEAR_OPTIONS = buildYearOptions({
  includeAllOption: false,
  asNumber: true,
});
const MONTH_OPTIONS = buildMonthOptions({
  includeAllOption: true,
  asNumber: true,
});

const SemiCircleStat = ({ label, value, subtitle, color, isDarkMode }) => {
  const safeValue = Math.max(0, Math.min(value, 100));
  const radius = 60;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference - (safeValue / 100) * circumference || 0;

  return (
    <div className="flex flex-col items-center justify-center space-y-3">
      <div className="relative w-36 h-24">
        <svg
          viewBox="0 0 160 90"
          className="w-full h-full"
          role="img"
          aria-label={`${label} ${safeValue} persen`}
        >
          <path
            d="M20 80 A60 60 0 0 1 140 80"
            fill="transparent"
            stroke={isDarkMode ? "#374151" : "#E5E7EB"}
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M20 80 A60 60 0 0 1 140 80"
            fill="transparent"
            stroke={color}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        <div className="absolute inset-0 flex items-end justify-center pb-4">
          <span className={`text-xl font-bold ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`}>{safeValue}%</span>
        </div>
      </div>
      <p className={`text-base font-semibold text-center ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>{label}</p>
      {subtitle && (
        <p className={`text-sm text-center max-w-[12rem] ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>{subtitle}</p>
      )}
    </div>
  );
};

export default function AdminOPDDashboard() {
  const navigate = useNavigate();
  const handleLogout = useLogout();
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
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

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDownloadMenu && !event.target.closest('.relative')) {
        setShowDownloadMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDownloadMenu]);

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  const handleUnauthorized = useCallback(() => {
    navigate("/login");
  }, [navigate]);

  const { dashboardData, loading, error } = useAdminOPDDashboard({
    onUnauthorized: handleUnauthorized,
    year: selectedYear,
    month: selectedMonth,
  });

  const ticketCount = dashboardData?.ticketCount || {};
  const slaPercentage = dashboardData?.slaPercentage || {};
  const recentTickets = dashboardData?.recentTicket || [];

  const totalSla = (slaPercentage.met || 0) + (slaPercentage.not_met || 0) + (slaPercentage.onprogress || 0);
  const onProgressPercentage = totalSla > 0 ? parseFloat(((slaPercentage.onprogress || 0) / totalSla * 100).toFixed(2)) : 0;

  const getMonthName = useCallback((monthNum) => {
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", 
                    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return months[monthNum - 1] || "";
  }, []);

  const downloadAsCSV = useCallback(() => {
    if (!dashboardData) {
      alert("Data belum tersedia untuk diunduh");
      return;
    }

    const filterText = `Filter: ${selectedYear ? `Tahun ${selectedYear}` : 'Semua Tahun'}${selectedMonth ? `, ${getMonthName(parseInt(selectedMonth))}` : ', Semua Bulan'}`;
    
    let csvContent = "Dashboard Admin OPD\n";
    csvContent += filterText + "\n";
    csvContent += `Tanggal Export: ${new Date().toLocaleString('id-ID')}\n\n`;

    // Summary Statistics
    csvContent += "RINGKASAN TIKET\n";
    csvContent += "Kategori,Jumlah\n";
    csvContent += `Total Tiket,${ticketCount.totalTicket || 0}\n`;
    csvContent += `Tiket Baru,${ticketCount.newTicket || 0}\n`;
    csvContent += `Tiket Diproses,${ticketCount.onProgress || 0}\n`;
    csvContent += `Tiket Selesai,${ticketCount.complete || 0}\n\n`;

    // SLA Performance
    csvContent += "PERFORMA SLA\n";
    csvContent += "Status,Jumlah,Persentase\n";
    csvContent += `Terpenuhi,${slaPercentage.met || 0},${slaPercentage.metPercentage || 0}%\n`;
    csvContent += `Tidak Terpenuhi,${slaPercentage.not_met || 0},${slaPercentage.notMetPercentage || 0}%\n`;
    csvContent += `Dalam Proses,${slaPercentage.onprogress || 0},${slaPercentage.onprogress || 0}%\n\n`;

    // Recent Tickets
    if (recentTickets.length > 0) {
      csvContent += "TIKET TERBARU\n";
      csvContent += "Kode Tiket,Nama Tiket,Pelapor,Tipe,Status,Tanggal\n";
      recentTickets.forEach((ticket) => {
        csvContent += `${ticket.ticket_code || '-'},"${ticket.ticket_name || '-'}",${ticket.reporter_name || '-'},${ticket.reporter_type || '-'},${ticket.ticket_status || '-'},${ticket.created_at || '-'}\n`;
      });
    }

    // Create and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const filename = `Dashboard_AdminOPD_${selectedYear || 'All'}_${selectedMonth || 'All'}_${new Date().getTime()}.csv`;
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setShowDownloadMenu(false);
  }, [dashboardData, ticketCount, slaPercentage, recentTickets, selectedYear, selectedMonth, getMonthName]);

  const downloadAsXLSX = useCallback(() => {
    if (!dashboardData) {
      alert("Data belum tersedia untuk diunduh");
      return;
    }

    const workbook = XLSX.utils.book_new();
    const exportTimestamp = new Date().toLocaleString("id-ID");
    const selectedFilter = {
      tahun: selectedYear || "Semua Tahun",
      bulan: selectedMonth ? getMonthName(parseInt(selectedMonth)) : "Semua Bulan",
    };

    // Sheet 1: Ringkasan
    const summarySheetData = [
      ["Dashboard Admin OPD"],
      ["Tanggal Export", exportTimestamp],
      ["Filter Tahun", selectedFilter.tahun],
      ["Filter Bulan", selectedFilter.bulan],
      [],
      ["RINGKASAN TIKET"],
      ["Kategori", "Jumlah"],
      ["Total Tiket", ticketCount.totalTicket || 0],
      ["Tiket Baru", ticketCount.newTicket || 0],
      ["Tiket Diproses", ticketCount.onProgress || 0],
      ["Tiket Selesai", ticketCount.complete || 0],
      [],
      ["PERFORMA SLA"],
      ["Status", "Jumlah", "Persentase"],
      ["Terpenuhi", slaPercentage.met || 0, `${slaPercentage.metPercentage || 0}%`],
      ["Tidak Terpenuhi", slaPercentage.not_met || 0, `${slaPercentage.notMetPercentage || 0}%`],
      ["Dalam Proses", slaPercentage.onprogress || 0, `${onProgressPercentage}%`],
    ];

    // Add Recent Tickets to summary
    if (recentTickets.length > 0) {
      summarySheetData.push([]);
      summarySheetData.push(["TIKET TERBARU"]);
      summarySheetData.push(["Kode Tiket", "Nama Tiket", "Pelapor", "Tipe", "Status", "Tanggal"]);
      recentTickets.forEach((ticket) => {
        summarySheetData.push([
          ticket.ticket_code || "-",
          ticket.ticket_name || "-",
          ticket.reporter_name || "-",
          ticket.reporter_type || "-",
          ticket.ticket_status || "-",
          ticket.created_at ? new Date(ticket.created_at).toLocaleDateString("id-ID") : "-",
        ]);
      });
    }

    const summarySheet = XLSX.utils.aoa_to_sheet(summarySheetData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Ringkasan");

    // Sheet 2: SLA Performance (detailed)
    const slaSheetData = [
      ["Status", "Jumlah", "Persentase"],
      ["Terpenuhi", slaPercentage.met || 0, slaPercentage.metPercentage || 0],
      ["Tidak Terpenuhi", slaPercentage.not_met || 0, slaPercentage.notMetPercentage || 0],
      ["Dalam Proses", slaPercentage.onprogress || 0, onProgressPercentage],
    ];
    const slaSheet = XLSX.utils.aoa_to_sheet(slaSheetData);
    XLSX.utils.book_append_sheet(workbook, slaSheet, "Performa SLA");

    // Sheet 3: Recent Tickets (detailed)
    if (recentTickets.length > 0) {
      const ticketsSheetData = [
        ["Kode Tiket", "Nama Tiket", "Pelapor", "Tipe", "Status", "Tanggal"],
      ];
      recentTickets.forEach((ticket) => {
        ticketsSheetData.push([
          ticket.ticket_code || "-",
          ticket.ticket_name || "-",
          ticket.reporter_name || "-",
          ticket.reporter_type || "-",
          ticket.ticket_status || "-",
          ticket.created_at ? new Date(ticket.created_at).toLocaleDateString("id-ID") : "-",
        ]);
      });
      const ticketsSheet = XLSX.utils.aoa_to_sheet(ticketsSheetData);
      XLSX.utils.book_append_sheet(workbook, ticketsSheet, "Tiket Terbaru");
    }

    const filename = `Dashboard_AdminOPD_${selectedYear || "All"}_${selectedMonth || "All"}_${new Date().getTime()}.xlsx`;
    XLSX.writeFile(workbook, filename);

    setShowDownloadMenu(false);
  }, [dashboardData, ticketCount, slaPercentage, recentTickets, selectedYear, selectedMonth, getMonthName, onProgressPercentage]);

  const downloadAsPDF = useCallback(async () => {
    if (!dashboardData) {
      alert("Data belum tersedia untuk diunduh");
      return;
    }
    
    try {
      console.log('Starting PDF export...');
      await exportAdminOPDToPDF(dashboardData, selectedYear, selectedMonth, isDarkMode);
      console.log('PDF export completed!');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Terjadi kesalahan saat membuat PDF: ' + error.message);
    }
    
    setShowDownloadMenu(false);
  }, [dashboardData, selectedYear, selectedMonth, isDarkMode]);

  const slaStats = [
    {
      label: "SLA Terpenuhi",
      value: slaPercentage.metPercentage || 0,
      subtitle: `${slaPercentage.met || 0} tiket memenuhi SLA`,
      color: "#10B981",
    },
    {
      label: "SLA Tidak Terpenuhi",
      value: slaPercentage.notMetPercentage || 0,
      subtitle: `${slaPercentage.not_met || 0} tiket melewati SLA`,
      color: "#EF4444",
    },
    {
      label: "Dalam Proses",
      value: onProgressPercentage,
      subtitle: `${slaPercentage.onprogress || 0} tiket sedang diproses`,
      color: "#F59E0B",
    },
  ];

  const { links, actions } = React.useMemo(
    () => getNavbarVariant("admin-opd", { 
      onLogout: handleLogout,
      toggleDarkMode,
      isDarkMode
    }),
    [handleLogout, toggleDarkMode, isDarkMode]
  );

  return (
    <div className={`font-sans min-h-screen transition-colors duration-500 ${isDarkMode ? "bg-gray-950 text-gray-300" : "bg-gray-50 text-gray-900"}`}>
      <div
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "top center",
          backgroundRepeat: "no-repeat",
        }}
        className="pb-8 relative"
      >
        {isDarkMode && <div className="absolute inset-0 bg-black/40" />}
        <div className="relative z-10">
          <Navbar links={links} activeLink="/admin-opd" actions={actions} isDarkMode={isDarkMode} />
          <div className="container mx-auto px-4 mt-8 md:mt-12">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              <h1 className={`text-3xl md:text-5xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                Dashboard Admin OPD
              </h1>
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 w-full lg:w-auto">
                <FilterDropdown
                  placeholder="Tahun"
                  options={YEAR_OPTIONS}
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  isDarkMode={isDarkMode}
                />
                <FilterDropdown
                  placeholder="Bulan"
                  options={MONTH_OPTIONS}
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  isDarkMode={isDarkMode}
                />
                <div className="relative">
                  <button 
                    onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                    disabled={!dashboardData}
                    className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors duration-300 ${
                      isDarkMode ? "bg-indigo-400 hover:bg-indigo-500 text-white" : "bg-indigo-500 hover:bg-indigo-600 text-white"
                    } ${!dashboardData ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <Download size={20} />
                    <span>UNDUH</span>
                  </button>
                  
                  {showDownloadMenu && (
                    <div className={`absolute right-0 mt-2 w-48 rounded-lg shadow-lg z-50 border transition-colors duration-300 ${
                      isDarkMode 
                        ? "bg-gray-800 border-gray-700" 
                        : "bg-white border-gray-200"
                    }`}>
                      <div className="py-1">
                        <button
                          onClick={downloadAsPDF}
                          className={`w-full text-left px-4 py-2 flex items-center space-x-2 transition-colors duration-200 ${
                            isDarkMode
                              ? "hover:bg-gray-700 text-gray-100"
                              : "hover:bg-gray-100 text-gray-700"
                          }`}
                        >
                          <FileText size={16} />
                          <span>Download PDF</span>
                        </button>
                        <button
                          onClick={downloadAsCSV}
                          className={`w-full text-left px-4 py-2 flex items-center space-x-2 transition-colors duration-200 ${
                            isDarkMode
                              ? "hover:bg-gray-700 text-gray-100"
                              : "hover:bg-gray-100 text-gray-700"
                          }`}
                        >
                          <Download size={16} />
                          <span>Download CSV</span>
                        </button>
                        <button
                          onClick={downloadAsXLSX}
                          className={`w-full text-left px-4 py-2 flex items-center space-x-2 transition-colors duration-200 ${
                            isDarkMode
                              ? "hover:bg-gray-700 text-gray-100"
                              : "hover:bg-gray-100 text-gray-700"
                          }`}
                        >
                          <Download size={16} />
                          <span>Download XLSX</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 mt-10 pb-12">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin text-indigo-500 mx-auto" />
              <p className={`mt-4 ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Memuat data dashboard...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <p className={`text-lg ${isDarkMode ? "text-red-400" : "text-red-500"}`}>{error}</p>
              <button
                onClick={() => window.location.reload()}
                className={`mt-4 px-4 py-2 rounded-lg text-white transition-colors ${isDarkMode ? "bg-indigo-600 hover:bg-indigo-700" : "bg-indigo-500 hover:bg-indigo-600"}`}
              >
                Coba Lagi
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <DashboardStatCard
                title="Total Tiket"
                value={ticketCount.totalTicket || 0}
                color="bg-purple-400"
                icon={<ClipboardList className="h-5 w-5 text-white" />}
                isDarkMode={isDarkMode}
              />
              <DashboardStatCard
                title="Tiket Baru"
                value={ticketCount.newTicket || 0}
                color="bg-indigo-400"
                icon={<Ticket className="h-5 w-5 text-white" />}
                isDarkMode={isDarkMode}
              />
              <DashboardStatCard
                title="Sedang Diproses"
                value={ticketCount.onProgress || 0}
                color="bg-yellow-400"
                icon={<Loader2 className="h-5 w-5 text-white" />}
                isDarkMode={isDarkMode}
              />
              <DashboardStatCard
                title="Selesai"
                value={ticketCount.complete || 0}
                color="bg-green-400"
                icon={<CheckCircle className="h-5 w-5 text-white" />}
                isDarkMode={isDarkMode}
              />
            </div>

            <div className="mb-8">
              <ChartCard title="Statistik SLA" className="h-full" isDarkMode={isDarkMode}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-4">
                  {slaStats.map((item) => (
                    <SemiCircleStat key={item.label} {...item} isDarkMode={isDarkMode} />
                  ))}
                </div>
              </ChartCard>
            </div>

            <ChartCard title="Tiket Terbaru" icon={<Ticket />} isDarkMode={isDarkMode}>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className={`border-b ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
                      <th className={`py-3 px-4 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Kode Tiket</th>
                      <th className={`py-3 px-4 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Nama Tiket</th>
                      <th className={`py-3 px-4 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Pelapor</th>
                      <th className={`py-3 px-4 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Tipe</th>
                      <th className={`py-3 px-4 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Status</th>
                      <th className={`py-3 px-4 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Tanggal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTickets.length > 0 ? (
                      recentTickets.map((ticket, index) => (
                        <tr key={index} className={`border-b ${isDarkMode ? "border-gray-700 hover:bg-gray-800" : "border-gray-200 hover:bg-gray-50"}`}>
                          <td className={`py-3 px-4 font-mono text-sm ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`}>
                            {ticket.ticket_code}
                          </td>
                          <td className={`py-3 px-4 ${isDarkMode ? "text-gray-300" : "text-gray-900"}`}>{ticket.ticket_name}</td>
                          <td className={`py-3 px-4 ${isDarkMode ? "text-gray-300" : "text-gray-900"}`}>{ticket.reporter_name}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-1 rounded text-xs ${
                                ticket.reporter_type === "Internal"
                                  ? isDarkMode ? "bg-blue-900/50 text-blue-300" : "bg-blue-100 text-blue-700"
                                  : isDarkMode ? "bg-orange-900/50 text-orange-300" : "bg-orange-100 text-orange-700"
                              }`}
                            >
                              {ticket.reporter_type}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-1 rounded text-xs ${
                                ticket.ticket_status === "Selesai"
                                  ? isDarkMode ? "bg-green-900/50 text-green-300" : "bg-green-100 text-green-700"
                                  : ticket.ticket_status === "Proses"
                                  ? isDarkMode ? "bg-yellow-900/50 text-yellow-300" : "bg-yellow-100 text-yellow-700"
                                  : isDarkMode ? "bg-indigo-900/50 text-indigo-300" : "bg-indigo-100 text-indigo-700"
                              }`}
                            >
                              {ticket.ticket_status}
                            </span>
                          </td>
                          <td className={`py-3 px-4 text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                            {new Date(ticket.created_at).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className={`py-8 text-center ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                          Tidak ada tiket terbaru
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </ChartCard>
          </>
        )}
      </main>
    </div>
  );
}
