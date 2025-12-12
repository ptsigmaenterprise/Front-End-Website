import React, { useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar.jsx";
import {
  Download,
  FileText,
  CheckCircle,
  XCircle,
  Loader2,
  AlertTriangle,
  Clock,
} from "lucide-react";
import * as XLSX from "xlsx";
import DashboardStatCard from "../../components/ui/DashboardStatCard.jsx";
import FilterDropdown from "../../components/ui/FilterDropdown.jsx";
import ChartCard from "../../components/ui/ChartCard.jsx";
import MultiLineChart from "../../components/charts/MultiLineChart.jsx";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";
import { buildMonthOptions, buildYearOptions } from "../../data/filterOptions.js";
import { useLogout } from "../../hooks/useLogout.js";
import { useApprovalEscalationDashboard } from "../../hooks/useApprovalEscalationDashboard.js";
import { exportApprovalEscalationToPDF } from "../../utils/pdfExport.js";

const YEAR_OPTIONS = buildYearOptions({
  includeAllOption: false,
  asNumber: true,
});
const MONTH_OPTIONS = buildMonthOptions({
  includeAllOption: true,
  asNumber: true,
});

export default function ApprovalEscalationDashboard() {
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

  const toggleDarkMode = React.useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  const handleUnauthorized = useCallback(() => {
    navigate("/login");
  }, [navigate]);

  const { dashboardData, loading, error } = useApprovalEscalationDashboard({
    onUnauthorized: handleUnauthorized,
    year: selectedYear,
    month: selectedMonth,
  });

  const ticketCounts = dashboardData?.ticketCounts || {};
  const ticketStatistic = dashboardData?.ticketStatistic || {};
  const slaWarnings = dashboardData?.slaWarnings || [];
  const activeOldestTickets = dashboardData?.activeOldestTickets || {};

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
    
    let csvContent = "Dashboard Approval & Escalation\n";
    csvContent += filterText + "\n";
    csvContent += `Tanggal Export: ${new Date().toLocaleString('id-ID')}\n\n`;

    // Ticket Statistics
    if (ticketStatistic.labels) {
      csvContent += "STATISTIK TIKET BULANAN\n";
      csvContent += "Bulan,Diajukan,Proses,Ditolak,Review,Buka Kembali,Diubah,Ditutup,Selesai\n";
      ticketStatistic.labels.forEach((label, index) => {
        const submitted = ticketStatistic.datasets.sumbitted?.[index] || 0;
        const process = ticketStatistic.datasets.process?.[index] || 0;
        const rejected = ticketStatistic.datasets.rejected?.[index] || 0;
        const review = ticketStatistic.datasets.review?.[index] || 0;
        const reopen = ticketStatistic.datasets.reopen?.[index] || 0;
        const change = ticketStatistic.datasets.change?.[index] || 0;
        const closed = ticketStatistic.datasets.closed?.[index] || 0;
        const complete = ticketStatistic.datasets.complete?.[index] || 0;
        
        csvContent += `${label},${submitted},${process},${rejected},${review},${reopen},${change},${closed},${complete}\n`;
      });
      csvContent += "\n";
    }

    // SLA Warnings
    if (slaWarnings.length > 0) {
      csvContent += "PERINGATAN SLA\n";
      csvContent += "Kode Tiket,Judul,Progress,Waktu Tersisa\n";
      slaWarnings.forEach((warning) => {
        csvContent += `${warning.ticket_code || '-'},"${warning.ticket_name || '-'}",${warning.sla_progress || 0}%,${warning.time_remaining || '-'}\n`;
      });
      csvContent += "\n";
    }

    // Oldest Active Tickets - Incident
    if (activeOldestTickets.incident?.length > 0) {
      csvContent += "TIKET INCIDENT TERTUA YANG MASIH AKTIF\n";
      csvContent += "Kode Tiket,Nama Tiket,Status,Waktu Dibuat\n";
      activeOldestTickets.incident.forEach((ticket) => {
        csvContent += `${ticket.code || '-'},"${ticket.name || '-'}",${ticket.status_ticket || '-'},${ticket.created_at || '-'}\n`;
      });
      csvContent += "\n";
    }

    // Oldest Active Tickets - Request
    if (activeOldestTickets.request?.length > 0) {
      csvContent += "TIKET REQUEST TERTUA YANG MASIH AKTIF\n";
      csvContent += "Kode Tiket,Nama Tiket,Status,Waktu Dibuat\n";
      activeOldestTickets.request.forEach((ticket) => {
        csvContent += `${ticket.code || '-'},"${ticket.name || '-'}",${ticket.status_ticket || '-'},${ticket.created_at || '-'}\n`;
      });
    }

    // Create and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const filename = `Dashboard_ApprovalEscalation_${selectedYear || 'All'}_${selectedMonth || 'All'}_${new Date().getTime()}.csv`;
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setShowDownloadMenu(false);
  }, [dashboardData, ticketCounts, slaWarnings, activeOldestTickets, selectedYear, selectedMonth, getMonthName]);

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
      ["Dashboard Approval & Escalation"],
      ["Tanggal Export", exportTimestamp],
      ["Filter Tahun", selectedFilter.tahun],
      ["Filter Bulan", selectedFilter.bulan],
      [],
      ["RINGKASAN TIKET"],
      ["Kategori", "Jumlah"],
      ["Tiket Baru", ticketCounts.newTicket || 0],
      ["Tiket Disetujui", ticketCounts.approvedTicket || 0],
      ["Tiket Ditolak", ticketCounts.reject || 0],
    ];

    // Add Statistik Tiket Bulanan to summary
    if (ticketStatistic.labels && ticketStatistic.labels.length > 0) {
      summarySheetData.push([]);
      summarySheetData.push(["STATISTIK TIKET BULANAN"]);
      summarySheetData.push(["Bulan", "Diajukan", "Proses", "Ditolak", "Review", "Reopen", "Diubah", "Ditutup", "Selesai"]);
      ticketStatistic.labels.forEach((label, index) => {
        summarySheetData.push([
          label,
          ticketStatistic.datasets.sumbitted?.[index] || 0,
          ticketStatistic.datasets.process?.[index] || 0,
          ticketStatistic.datasets.rejected?.[index] || 0,
          ticketStatistic.datasets.review?.[index] || 0,
          ticketStatistic.datasets.reopen?.[index] || 0,
          ticketStatistic.datasets.change?.[index] || 0,
          ticketStatistic.datasets.closed?.[index] || 0,
          ticketStatistic.datasets.complete?.[index] || 0,
        ]);
      });
    }

    // Add Peringatan SLA to summary
    if (slaWarnings.length > 0) {
      summarySheetData.push([]);
      summarySheetData.push(["PERINGATAN SLA"]);
      summarySheetData.push(["Kode Tiket", "Nama Tiket", "Progress (%)", "Sisa Waktu"]);
      slaWarnings.forEach(warning => {
        summarySheetData.push([
          warning.ticket_code || "-",
          warning.ticket_name || "-",
          warning.progress_percentage ? warning.progress_percentage.toFixed(0) : "0",
          warning.time_remaining || "-"
        ]);
      });
    }

    // Add Tiket Incident Terlama to summary
    if (activeOldestTickets.incident?.length > 0) {
      summarySheetData.push([]);
      summarySheetData.push(["TIKET INCIDENT TERLAMA"]);
      summarySheetData.push(["Kode", "Nama", "Status", "Tanggal"]);
      activeOldestTickets.incident.forEach(ticket => {
        summarySheetData.push([
          ticket.code || "-",
          ticket.name || "-",
          ticket.status_ticket || "-",
          ticket.created_at ? new Date(ticket.created_at).toLocaleDateString("id-ID") : "-"
        ]);
      });
    }

    // Add Tiket Request Terlama to summary
    if (activeOldestTickets.request?.length > 0) {
      summarySheetData.push([]);
      summarySheetData.push(["TIKET REQUEST TERLAMA"]);
      summarySheetData.push(["Kode", "Nama", "Status", "Tanggal"]);
      activeOldestTickets.request.forEach(ticket => {
        summarySheetData.push([
          ticket.code || "-",
          ticket.name || "-",
          ticket.status_ticket || "-",
          ticket.created_at ? new Date(ticket.created_at).toLocaleDateString("id-ID") : "-"
        ]);
      });
    }

    const summarySheet = XLSX.utils.aoa_to_sheet(summarySheetData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Ringkasan");

    // Sheet 2: Statistik Bulanan (detailed)
    if (ticketStatistic.labels && ticketStatistic.labels.length > 0) {
      const statsSheetData = [
        ["Bulan", "Diajukan", "Proses", "Ditolak", "Review", "Reopen", "Diubah", "Ditutup", "Selesai"],
        ...ticketStatistic.labels.map((label, index) => [
          label,
          ticketStatistic.datasets.sumbitted?.[index] || 0,
          ticketStatistic.datasets.process?.[index] || 0,
          ticketStatistic.datasets.rejected?.[index] || 0,
          ticketStatistic.datasets.review?.[index] || 0,
          ticketStatistic.datasets.reopen?.[index] || 0,
          ticketStatistic.datasets.change?.[index] || 0,
          ticketStatistic.datasets.closed?.[index] || 0,
          ticketStatistic.datasets.complete?.[index] || 0,
        ])
      ];
      const statsSheet = XLSX.utils.aoa_to_sheet(statsSheetData);
      XLSX.utils.book_append_sheet(workbook, statsSheet, "Statistik Bulanan");
    }

    // Sheet 3: Peringatan SLA (detailed)
    if (slaWarnings.length > 0) {
      const warningSheetData = [
        ["Kode Tiket", "Nama Tiket", "Progress (%)", "Sisa Waktu"],
        ...slaWarnings.map(warning => [
          warning.ticket_code || "-",
          warning.ticket_name || "-",
          warning.progress_percentage ? warning.progress_percentage.toFixed(0) : "0",
          warning.time_remaining || "-"
        ])
      ];
      const warningSheet = XLSX.utils.aoa_to_sheet(warningSheetData);
      XLSX.utils.book_append_sheet(workbook, warningSheet, "Peringatan SLA");
    }

    // Sheet 4: Tiket Aktif Terlama - Incident (detailed)
    if (activeOldestTickets.incident?.length > 0) {
      const incidentSheetData = [
        ["Kode Tiket", "Nama Tiket", "Status", "Tanggal"],
        ...activeOldestTickets.incident.map(ticket => [
          ticket.code || "-",
          ticket.name || "-",
          ticket.status_ticket || "-",
          ticket.created_at ? new Date(ticket.created_at).toLocaleDateString("id-ID") : "-"
        ])
      ];
      const incidentSheet = XLSX.utils.aoa_to_sheet(incidentSheetData);
      XLSX.utils.book_append_sheet(workbook, incidentSheet, "Tiket Incident Terlama");
    }

    // Sheet 5: Tiket Aktif Terlama - Request (detailed)
    if (activeOldestTickets.request?.length > 0) {
      const requestSheetData = [
        ["Kode Tiket", "Nama Tiket", "Status", "Tanggal"],
        ...activeOldestTickets.request.map(ticket => [
          ticket.code || "-",
          ticket.name || "-",
          ticket.status_ticket || "-",
          ticket.created_at ? new Date(ticket.created_at).toLocaleDateString("id-ID") : "-"
        ])
      ];
      const requestSheet = XLSX.utils.aoa_to_sheet(requestSheetData);
      XLSX.utils.book_append_sheet(workbook, requestSheet, "Tiket Request Terlama");
    }

    const filename = `Dashboard_ApprovalEscalation_${selectedYear || "All"}_${selectedMonth || "All"}_${new Date().getTime()}.xlsx`;
    XLSX.writeFile(workbook, filename);

    setShowDownloadMenu(false);
  }, [dashboardData, ticketCounts, ticketStatistic, slaWarnings, activeOldestTickets, selectedYear, selectedMonth, getMonthName]);

  const downloadAsPDF = useCallback(async () => {
    if (!dashboardData) {
      alert("Data belum tersedia untuk diunduh");
      return;
    }

    try {
      await exportApprovalEscalationToPDF(dashboardData, selectedYear, selectedMonth, isDarkMode);
    } catch (error) {
      console.error("Error exporting Approval & Escalation PDF:", error);
      alert(`Terjadi kesalahan saat membuat PDF: ${error?.message || error}`);
    }

    setShowDownloadMenu(false);
  }, [dashboardData, selectedYear, selectedMonth, isDarkMode]);

  const chartData = useMemo(() => {
    if (!ticketStatistic.labels || !ticketStatistic.datasets) return [];
    return ticketStatistic.labels.map((label, index) => ({
      name: label,
      Diajukan: ticketStatistic.datasets.sumbitted?.[index] || 0,
      Proses: ticketStatistic.datasets.process?.[index] || 0,
      Ditolak: ticketStatistic.datasets.rejected?.[index] || 0,
      Review: ticketStatistic.datasets.review?.[index] || 0,
      Reopen: ticketStatistic.datasets.reopen?.[index] || 0,
      Diubah: ticketStatistic.datasets.change?.[index] || 0,
      Ditutup: ticketStatistic.datasets.closed?.[index] || 0,
      Selesai: ticketStatistic.datasets.complete?.[index] || 0,
    }));
  }, [ticketStatistic]);

  const chartLines = [
    { dataKey: "Diajukan", name: "Diajukan", color: "#6366F1" }, // Indigo
    { dataKey: "Proses", name: "Proses", color: "#F59E0B" }, // Amber
    { dataKey: "Ditolak", name: "Ditolak", color: "#EF4444" }, // Red
    { dataKey: "Review", name: "Review", color: "#8B5CF6" }, // Purple
    { dataKey: "Reopen", name: "Buka Kembali", color: "#EC4899" }, // Pink
    { dataKey: "Diubah", name: "Diubah", color: "#0EA5E9" }, // Sky
    { dataKey: "Ditutup", name: "Ditutup", color: "#64748B" }, // Slate
    { dataKey: "Selesai", name: "Selesai", color: "#10B981" }, // Emerald
  ];

  const { links, actions } = useMemo(
    () => getNavbarVariant("admin-opd", { onLogout: handleLogout, toggleDarkMode, isDarkMode }),
    [handleLogout, toggleDarkMode, isDarkMode]
  );

  const formatTimeRemaining = (timeStr) => {
    if (!timeStr) return "-";
    if (timeStr.startsWith("-")) {
      return "Terlewat";
    }
    return timeStr.split(".")[0];
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return "bg-red-500";
    if (percentage >= 80) return "bg-yellow-500";
    return "bg-green-500";
  };

  return (
    <div className={`font-sans min-h-screen transition-colors duration-500 ${isDarkMode ? "bg-gray-950 text-gray-300" : "bg-gray-50 text-gray-900"}`}>
      <div
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "100%",
          backgroundPosition: "top center",
          backgroundRepeat: "no-repeat",
        }}
        className="pb-8 relative"
      >
        {isDarkMode && <div className="absolute inset-0 bg-black/40" />}
        <div className="relative z-10">
          <Navbar links={links} activeLink="/dashboard/approval-escalation" actions={actions} isDarkMode={isDarkMode} />
          <div className="container mx-auto px-4 mt-12">
            <div className="flex justify-between items-center">
              <h1 className={`text-4xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                Dashboard Eskalasi & Approval
              </h1>
              <div className="flex items-center space-x-4">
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
              <Loader2 className={`h-12 w-12 animate-spin mx-auto ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`} />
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <DashboardStatCard
                title="Tiket Baru"
                value={ticketCounts.newTicket || 0}
                color="bg-indigo-400"
                icon={<FileText className="h-5 w-5 text-white" />}
                isDarkMode={isDarkMode}
              />
              <DashboardStatCard
                title="Tiket Disetujui"
                value={ticketCounts.approvedTicket || 0}
                color="bg-green-400"
                icon={<CheckCircle className="h-5 w-5 text-white" />}
                isDarkMode={isDarkMode}
              />
              <DashboardStatCard
                title="Tiket Ditolak"
                value={ticketCounts.reject || 0}
                color="bg-red-400"
                icon={<XCircle className="h-5 w-5 text-white" />}
                isDarkMode={isDarkMode}
              />
            </div>

            <div className="mb-8">
              <MultiLineChart
                title="Statistik Tiket"
                data={chartData}
                xAxisKey="name"
                lines={chartLines}
                minHeight={320}
                isDarkMode={isDarkMode}
              />
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 mb-8">
              <ChartCard title="Peringatan SLA" icon={<AlertTriangle className="text-yellow-500" />} isDarkMode={isDarkMode}>
                <div className="overflow-x-auto max-h-96 overflow-y-auto">
                  <table className="w-full text-left text-sm">
                    <thead className={`sticky top-0 ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
                      <tr className={`border-b ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
                        <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Kode</th>
                        <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Nama Tiket</th>
                        <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Progress</th>
                        <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Sisa Waktu</th>
                      </tr>
                    </thead>
                    <tbody>
                      {slaWarnings.length > 0 ? (
                        slaWarnings.map((warning, index) => (
                          <tr key={index} className={`border-b ${isDarkMode ? "border-gray-700 hover:bg-gray-700" : "border-gray-200 hover:bg-gray-50"}`}>
                            <td className={`py-2 px-3 font-mono text-xs ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`}>
                              {warning.ticket_code}
                            </td>
                            <td className={`py-2 px-3 truncate max-w-[150px] ${isDarkMode ? "text-gray-300" : "text-gray-900"}`} title={warning.ticket_name}>
                              {warning.ticket_name}
                            </td>
                            <td className="py-2 px-3">
                              <div className="flex items-center gap-2">
                                <div className={`w-16 rounded-full h-2 ${isDarkMode ? "bg-gray-700" : "bg-gray-200"}`}>
                                  <div
                                    className={`h-2 rounded-full ${getProgressColor(warning.progress_percentage)}`}
                                    style={{ width: `${Math.min(warning.progress_percentage, 100)}%` }}
                                  />
                                </div>
                                <span className={`text-xs ${warning.progress_percentage >= 100 ? 'text-red-600 font-semibold' : isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                  {warning.progress_percentage.toFixed(0)}%
                                </span>
                              </div>
                            </td>
                            <td className="py-2 px-3">
                              <span className={`text-xs ${warning.progress_percentage >= 100 ? 'text-red-600 font-semibold' : isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                {formatTimeRemaining(warning.time_remaining)}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className={`py-8 text-center ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                            Tidak ada peringatan SLA
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </ChartCard>

              <ChartCard title="Tiket Aktif Terlama" icon={<Clock className="text-orange-500" />} isDarkMode={isDarkMode}>
                <div className="space-y-4">
                  <div>
                    <h4 className={`text-sm font-medium mb-2 ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Incident</h4>
                    <div className="overflow-x-auto max-h-40 overflow-y-auto">
                      {activeOldestTickets.incident?.length > 0 ? (
                        <table className="w-full text-left text-sm">
                          <thead className={`sticky top-0 ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
                            <tr className={`border-b ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
                              <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Kode</th>
                              <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Nama</th>
                              <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Status</th>
                              <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Tanggal</th>
                            </tr>
                          </thead>
                          <tbody>
                            {activeOldestTickets.incident.map((ticket, index) => (
                              <tr key={index} className={`border-b ${isDarkMode ? "border-gray-700 hover:bg-gray-700" : "border-gray-200 hover:bg-gray-50"}`}>
                                <td className={`py-2 px-3 font-mono text-xs ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`}>{ticket.code}</td>
                                <td className={`py-2 px-3 truncate max-w-[120px] ${isDarkMode ? "text-gray-300" : "text-gray-900"}`} title={ticket.name}>{ticket.name}</td>
                                <td className="py-2 px-3">
                                  <span className={`px-2 py-1 rounded text-xs ${isDarkMode ? "bg-yellow-900/50 text-yellow-300" : "bg-yellow-100 text-yellow-700"}`}>
                                    {ticket.status_ticket}
                                  </span>
                                </td>
                                <td className={`py-2 px-3 text-xs ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                                  {new Date(ticket.created_at).toLocaleDateString("id-ID", {
                                    day: "numeric",
                                    month: "short",
                                  })}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <p className={`text-sm py-2 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Tidak ada tiket incident aktif</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className={`text-sm font-medium mb-2 ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Request</h4>
                    <div className="overflow-x-auto max-h-40 overflow-y-auto">
                      {activeOldestTickets.request?.length > 0 ? (
                        <table className="w-full text-left text-sm">
                          <thead className={`sticky top-0 ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
                            <tr className={`border-b ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
                              <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Kode</th>
                              <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Nama</th>
                              <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Status</th>
                              <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Tanggal</th>
                            </tr>
                          </thead>
                          <tbody>
                            {activeOldestTickets.request.map((ticket, index) => (
                              <tr key={index} className={`border-b ${isDarkMode ? "border-gray-700 hover:bg-gray-700" : "border-gray-200 hover:bg-gray-50"}`}>
                                <td className={`py-2 px-3 font-mono text-xs ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`}>{ticket.code}</td>
                                <td className={`py-2 px-3 truncate max-w-[120px] ${isDarkMode ? "text-gray-300" : "text-gray-900"}`} title={ticket.name}>{ticket.name}</td>
                                <td className="py-2 px-3">
                                  <span className={`px-2 py-1 rounded text-xs ${isDarkMode ? "bg-blue-900/50 text-blue-300" : "bg-blue-100 text-blue-700"}`}>
                                    {ticket.status_ticket}
                                  </span>
                                </td>
                                <td className={`py-2 px-3 text-xs ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                                  {new Date(ticket.created_at).toLocaleDateString("id-ID", {
                                    day: "numeric",
                                    month: "short",
                                  })}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <p className={`text-sm py-2 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Tidak ada tiket request aktif</p>
                      )}
                    </div>
                  </div>
                </div>
              </ChartCard>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
