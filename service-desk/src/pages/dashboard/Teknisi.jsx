import React, { useMemo, useState, useCallback, useEffect, useRef } from "react";
import {
  Bell,
  Download,
  UserCheck,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FileText,
} from "lucide-react";
import * as XLSX from "xlsx";
import { exportTeknisiToPDF } from "../../utils/pdfExport.js";

import Navbar from "../../components/layout/Navbar.jsx";
import DashboardStatCard from "../../components/ui/DashboardStatCard.jsx";
import FilterDropdown from "../../components/ui/FilterDropdown.jsx";
import MultiLineChart from "../../components/charts/MultiLineChart.jsx";
import RecentTicketsTable from "../../components/tables/RecentTicketsTable.jsx";
import ChartCard from "../../components/ui/ChartCard.jsx";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";
import { useTeknisiDashboard } from "../../hooks/useTeknisiDashboard.js";
import { adaptTicketData } from "../../utils/ticketAdapter.js";
import { useLogout } from "../../hooks/useLogout.js";
import { buildMonthOptions, buildYearOptions } from "../../data/filterOptions.js";



const YEAR_OPTIONS = buildYearOptions({
  includeAllOption: true,
  asNumber: true,
});

const MONTH_OPTIONS = buildMonthOptions({
  includeAllOption: true,
  asNumber: true,
});

export default function TeknisiDashboard() {
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const downloadMenuRef = useRef(null);
  const handleLogout = useLogout();

  useEffect(() => {
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDownloadMenu && downloadMenuRef.current && !downloadMenuRef.current.contains(event.target)) {
        setShowDownloadMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showDownloadMenu]);

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  const getMonthName = useCallback((monthNum) => {
    const months = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];
    return months[monthNum - 1] || "";
  }, []);

  const { dashboardData, loading, error } = useTeknisiDashboard({
    onUnauthorized: handleLogout,
    year,
    month,
  });

  const { links, actions } = useMemo(
    () => getNavbarVariant("teknisi", { 
      onLogout: handleLogout,
      toggleDarkMode,
      isDarkMode
    }),
    [handleLogout, toggleDarkMode, isDarkMode]
  );

  const chartData = useMemo(() => {
    if (!dashboardData?.ticketStatistic) return [];
    const { labels, datasets } = dashboardData.ticketStatistic;
    return labels.map((label, index) => ({
      name: label,
      Insiden: datasets.incident[index] || 0,
      Permintaan: datasets.request[index] || 0,
      Pembaruan: datasets.renewal[index] || 0,
      Kepegawaian: datasets.staffing[index] || 0,
    }));
  }, [dashboardData]);

  const recentTickets = useMemo(() => {
    if (!dashboardData?.recentTicket) return [];
    const { onProgress = [], complete = [] } = dashboardData.recentTicket;
    return [...onProgress, ...complete].map(adaptTicketData);
  }, [dashboardData]);

  const totalTickets =
    (dashboardData?.ticketCounts?.onProgress || 0) +
    (dashboardData?.ticketCounts?.complete || 0);

  const downloadAsCSV = useCallback(() => {
    if (!dashboardData) return;

    const selectedMonthName = month ? getMonthName(parseInt(month, 10)) : "Semua Bulan";
    const filterText = `Filter: ${year ? `Tahun ${year}` : "Semua Tahun"}${month ? `, ${selectedMonthName}` : ", Semua Bulan"}`;

    let csvContent = "Dashboard Service Desk - Teknisi\n";
    csvContent += `${filterText}\n`;
    csvContent += `Tanggal Export: ${new Date().toLocaleString("id-ID")}\n\n`;

    csvContent += "RINGKASAN TIKET\n";
    csvContent += "Kategori,Jumlah\n";
    csvContent += `Tiket Diproses,${dashboardData?.ticketCounts?.onProgress || 0}\n`;
    csvContent += `Tiket Selesai,${dashboardData?.ticketCounts?.complete || 0}\n`;
    csvContent += `Total Tiket Ditugaskan,${totalTickets}\n\n`;

    if (dashboardData?.ticketStatistic?.labels?.length) {
      csvContent += "STATISTIK BULANAN\n";
      csvContent += "Bulan,Insiden,Permintaan,Pembaruan,Kepegawaian\n";
      dashboardData.ticketStatistic.labels.forEach((label, index) => {
        const incident = dashboardData.ticketStatistic.datasets?.incident?.[index] || 0;
        const request = dashboardData.ticketStatistic.datasets?.request?.[index] || 0;
        const renewal = dashboardData.ticketStatistic.datasets?.renewal?.[index] || 0;
        const staffing = dashboardData.ticketStatistic.datasets?.staffing?.[index] || 0;
        csvContent += `${label},${incident},${request},${renewal},${staffing}\n`;
      });
      csvContent += "\n";
    }

    if (recentTickets.length > 0) {
      csvContent += "TIKET TERBARU\n";
      csvContent += "ID Tiket,Judul,Status,Tanggal\n";
      recentTickets.forEach((ticket) => {
        const ticketDate = ticket.createdAt
          ? new Date(ticket.createdAt).toLocaleString("id-ID")
          : "-";
        const sanitizedTitle = (ticket.title || "").replace(/,/g, " ");
        csvContent += `${ticket.ticketId || "-"},${sanitizedTitle},${ticket.status || "-"},${ticketDate}\n`;
      });
    }

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Dashboard_Teknisi_${year || "All"}_${month || "All"}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setShowDownloadMenu(false);
  }, [dashboardData, month, year, recentTickets, totalTickets, getMonthName]);

  const downloadAsXLSX = useCallback(() => {
    if (!dashboardData) {
      alert("Data belum tersedia untuk diunduh");
      return;
    }

    const workbook = XLSX.utils.book_new();
    const exportTimestamp = new Date().toLocaleString("id-ID");
    const selectedFilter = {
      tahun: year || "Semua Tahun",
      bulan: month ? getMonthName(parseInt(month, 10)) : "Semua Bulan",
    };

    // Sheet 1: Ringkasan
    const summarySheetData = [
      ["Dashboard Service Desk - Teknisi"],
      ["Tanggal Export", exportTimestamp],
      ["Filter Tahun", selectedFilter.tahun],
      ["Filter Bulan", selectedFilter.bulan],
      [],
      ["RINGKASAN TIKET"],
      ["Kategori", "Jumlah"],
      ["Tiket Diproses", dashboardData?.ticketCounts?.onProgress || 0],
      ["Tiket Selesai", dashboardData?.ticketCounts?.complete || 0],
      ["Total Tiket Ditugaskan", totalTickets],
    ];

    // Add Statistik Bulanan to summary
    if (dashboardData?.ticketStatistic?.labels && dashboardData.ticketStatistic.labels.length > 0) {
      summarySheetData.push([]);
      summarySheetData.push(["STATISTIK TIKET BULANAN"]);
      summarySheetData.push(["Bulan", "Insiden", "Permintaan", "Pembaruan", "Kepegawaian"]);
      dashboardData.ticketStatistic.labels.forEach((label, index) => {
        summarySheetData.push([
          label,
          dashboardData.ticketStatistic.datasets.incident?.[index] || 0,
          dashboardData.ticketStatistic.datasets.request?.[index] || 0,
          dashboardData.ticketStatistic.datasets.renewal?.[index] || 0,
          dashboardData.ticketStatistic.datasets.staffing?.[index] || 0,
        ]);
      });
    }

    // Add Tiket Terbaru to summary
    if (recentTickets.length > 0) {
      summarySheetData.push([]);
      summarySheetData.push(["TIKET TERBARU"]);
      summarySheetData.push(["ID Tiket", "Judul", "Status", "Tanggal"]);
      recentTickets.forEach((ticket) => {
        const ticketDate = ticket.createdAt
          ? new Date(ticket.createdAt).toLocaleString("id-ID")
          : "-";
        summarySheetData.push([
          ticket.ticketId || "-",
          ticket.title || "-",
          ticket.status || "-",
          ticketDate,
        ]);
      });
    }

    const summarySheet = XLSX.utils.aoa_to_sheet(summarySheetData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Ringkasan");

    // Sheet 2: Statistik Bulanan (detailed)
    if (dashboardData?.ticketStatistic?.labels && dashboardData.ticketStatistic.labels.length > 0) {
      const monthlySheetData = [
        ["Bulan", "Insiden", "Permintaan", "Pembaruan", "Kepegawaian"],
      ];
      dashboardData.ticketStatistic.labels.forEach((label, index) => {
        monthlySheetData.push([
          label,
          dashboardData.ticketStatistic.datasets.incident?.[index] || 0,
          dashboardData.ticketStatistic.datasets.request?.[index] || 0,
          dashboardData.ticketStatistic.datasets.renewal?.[index] || 0,
          dashboardData.ticketStatistic.datasets.staffing?.[index] || 0,
        ]);
      });
      const monthlySheet = XLSX.utils.aoa_to_sheet(monthlySheetData);
      XLSX.utils.book_append_sheet(workbook, monthlySheet, "Statistik Bulanan");
    }

    // Sheet 3: Tiket Terbaru (detailed)
    if (recentTickets.length > 0) {
      const ticketsSheetData = [
        ["ID Tiket", "Judul", "Status", "Tanggal"],
      ];
      recentTickets.forEach((ticket) => {
        const ticketDate = ticket.createdAt
          ? new Date(ticket.createdAt).toLocaleString("id-ID")
          : "-";
        ticketsSheetData.push([
          ticket.ticketId || "-",
          ticket.title || "-",
          ticket.status || "-",
          ticketDate,
        ]);
      });
      const ticketsSheet = XLSX.utils.aoa_to_sheet(ticketsSheetData);
      XLSX.utils.book_append_sheet(workbook, ticketsSheet, "Tiket Terbaru");
    }

    const filename = `Dashboard_Teknisi_${year || "All"}_${month || "All"}_${Date.now()}.xlsx`;
    XLSX.writeFile(workbook, filename);

    setShowDownloadMenu(false);
  }, [dashboardData, month, year, recentTickets, totalTickets, getMonthName]);

  const downloadAsPDF = useCallback(async () => {
    if (!dashboardData) {
      alert("Data belum tersedia untuk diunduh");
      return;
    }
    
    try {
      console.log('Starting PDF export...');
      await exportTeknisiToPDF(dashboardData, year, month, isDarkMode);
      console.log('PDF export completed!');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Terjadi kesalahan saat membuat PDF: ' + error.message);
    }
    
    setShowDownloadMenu(false);
  }, [dashboardData, year, month, isDarkMode]);

  const ChartSectionLoader = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className={`lg:col-span-3 flex flex-col justify-center items-center py-20 rounded-lg ${isDarkMode ? "bg-gray-800" : "bg-gray-100"}`}>
            <Loader2 className="animate-spin h-10 w-10 text-indigo-500" />
            <p className={`mt-3 text-base ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Memuat Data Chart...</p>
        </div>
    </div>
  );

  const ChartSectionError = ({ message }) => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className={`lg:col-span-3 flex flex-col justify-center items-center py-20 rounded-lg border ${isDarkMode ? "bg-red-900/20 border-red-800" : "bg-red-50 border-red-200"}`}>
            <AlertCircle className={`h-10 w-10 ${isDarkMode ? "text-red-400" : "text-red-500"}`} />
            <p className={`mt-3 text-base font-bold ${isDarkMode ? "text-red-400" : "text-red-600"}`}>Gagal Memuat Chart</p>
            <p className={`mt-1 text-sm ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>{message}</p>
        </div>
    </div>
  );

  return (
    <div className={`font-sans min-h-screen transition-colors duration-500 ${isDarkMode ? "bg-gray-950 text-gray-100" : "bg-gray-50 text-gray-900"}`}>
      <div
        style={{
          backgroundImage: isDarkMode ? "linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('/images/backgrounds/page-bg.png')" : "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "top center",
          backgroundRepeat: "no-repeat",
        }}
        className="pb-8"
      >
        <Navbar links={links} activeLink="/teknisi" actions={actions} isDarkMode={isDarkMode} />
        <div className="container mx-auto px-4 mt-8 md:mt-12">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <h1 className={`text-3xl md:text-5xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>Dashboard Teknisi</h1>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 w-full lg:w-auto">
              <FilterDropdown
                placeholder="Tahun"
                options={YEAR_OPTIONS}
                value={year}
                onChange={(e) => setYear(e.target.value)}
                isDarkMode={isDarkMode}
              />
              <FilterDropdown
                placeholder="Bulan"
                options={MONTH_OPTIONS}
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                isDarkMode={isDarkMode}
              />
              <div className="relative" ref={downloadMenuRef}>
                <button
                  type="button"
                  onClick={() => setShowDownloadMenu((prev) => !prev)}
                  className={`text-white px-4 py-2 rounded-lg flex items-center space-x-2 ${isDarkMode ? "bg-indigo-600 hover:bg-indigo-700" : "bg-indigo-500 hover:bg-indigo-600"}`}
                >
                  <Download size={20} />
                  <span>UNDUH</span>
                </button>
                {showDownloadMenu && (
                  <div className={`absolute right-0 mt-2 w-48 rounded-lg shadow-lg border text-sm z-10 ${isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}>
                    <button
                      type="button"
                      onClick={downloadAsPDF}
                      className={`w-full flex items-center gap-2 px-4 py-3 text-left rounded-t-lg ${isDarkMode ? "text-gray-100 hover:bg-gray-800" : "text-gray-700 hover:bg-gray-50"}`}
                    >
                      <FileText size={16} />
                      <span>Download PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={downloadAsCSV}
                      className={`w-full flex items-center gap-2 px-4 py-3 text-left border-t ${isDarkMode ? "text-gray-100 border-gray-700 hover:bg-gray-800" : "text-gray-700 border-gray-100 hover:bg-gray-50"}`}
                    >
                      <Download size={16} />
                      <span>Download CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={downloadAsXLSX}
                      className={`w-full flex items-center gap-2 px-4 py-3 text-left rounded-b-lg border-t ${isDarkMode ? "text-gray-100 border-gray-700 hover:bg-gray-800" : "text-gray-700 border-gray-100 hover:bg-gray-50"}`}
                    >
                      <Download size={16} />
                      <span>Download XLSX</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 mt-10 pb-12">
        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <DashboardStatCard
            title="Total Tiket Ditugaskan"
            value={totalTickets}
            color="bg-indigo-400"
            icon={<UserCheck className="h-5 w-5 text-white" />}
            isDarkMode={isDarkMode}
          />
          <DashboardStatCard
            title="Tiket Diproses"
            value={dashboardData?.ticketCounts?.onProgress || 0}
            color="bg-yellow-400"
            icon={<Loader2 className="h-5 w-5 text-white" />}
            isDarkMode={isDarkMode}
          />
          <DashboardStatCard
            title="Tiket Selesai"
            value={dashboardData?.ticketCounts?.complete || 0}
            color="bg-green-400"
            icon={<CheckCircle2 className="h-5 w-5 text-white" />}
            isDarkMode={isDarkMode}
          />
        </div>

        {/* Charts & Tables */}
        {loading ? (
          <ChartSectionLoader />
        ) : error ? (
          <ChartSectionError message={error} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <MultiLineChart
                title="Statistik Tiket Bulanan"
                data={chartData}
                lines={[
                  { name: "Insiden", dataKey: "Insiden", color: "#EF4444" },
                  { name: "Permintaan", dataKey: "Permintaan", color: "#3B82F6" },
                  { name: "Pembaruan", dataKey: "Pembaruan", color: "#10B981" },
                  { name: "Kepegawaian", dataKey: "Kepegawaian", color: "#F59E0B" },
                ]}
                xAxisKey="name"
                isDarkMode={isDarkMode}
              />
            </div>
            <div className="lg:col-span-1">
              <RecentTicketsTable tickets={recentTickets} isDarkMode={isDarkMode} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
