import React, { useMemo, useCallback, useState, useEffect } from "react";
import {
  Bell,
  Download,
  FileText,
  Ticket,
  Loader2,
  CheckCircle2,
  ClipboardList,
  Settings,
  AlertCircle,
  Moon,
  Sun,
} from "lucide-react";
import * as XLSX from "xlsx";

import Navbar from "../../components/layout/Navbar.jsx";
import ProfileMenuButton from "../../components/layout/ProfileMenuButton.jsx";
import PieChartComponent from "../../components/charts/PieChart.jsx";
import VerticalBarChart from "../../components/charts/VerticalBarChart.jsx";
import MultiLineChart from "../../components/charts/MultiLineChart.jsx";
import DashboardStatCard from "../../components/ui/DashboardStatCard.jsx";
import FilterDropdown from "../../components/ui/FilterDropdown.jsx";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";
import { useSeksiDashboard } from "../../hooks/useSeksiDashboard.js";
import { useLogout } from "../../hooks/useLogout.js";
import { buildMonthOptions, buildYearOptions } from "../../data/filterOptions.js";
import { exportSeksiToPDF } from "../../utils/pdfExport.js";

const ErrorDisplay = ({ message, isDarkMode = false }) => (
  <div className={`flex flex-col justify-center items-center h-screen ${isDarkMode ? "bg-gray-950" : "bg-gray-50"}`}>
    <div className={`flex flex-col items-center p-8 border-l-4 ${
      isDarkMode ? "bg-red-900/30 border-red-400 text-red-300" : "bg-red-100 border-red-500 text-red-700"
    }`}>
      <AlertCircle className="h-8 w-8 mb-4" />
      <p className="text-lg font-bold">Gagal Memuat Data</p>
      <p className="text-sm">{message}</p>
    </div>
  </div>
);

const YEAR_OPTIONS = buildYearOptions({
  includeAllOption: true,
  asNumber: true,
});

const MONTH_OPTIONS = buildMonthOptions({
  includeAllOption: true,
  asNumber: true,
});

const ChartSectionLoader = ({ isDarkMode = false }) => (
  <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
    <div className={`lg:col-span-3 flex flex-col justify-center items-center py-20 rounded-lg ${
      isDarkMode ? "bg-gray-800" : "bg-gray-100"
    }`}>
      <Loader2 className={`animate-spin h-10 w-10 ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`} />
      <p className={`mt-3 text-base ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>Memuat Data Chart...</p>
    </div>
  </div>
);

const ChartSectionError = ({ message, isDarkMode = false }) => (
  <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
    <div className={`lg:col-span-3 flex flex-col justify-center items-center py-20 border rounded-lg ${
      isDarkMode ? "bg-red-900/30 border-red-400" : "bg-red-50 border-red-200"
    }`}>
      <AlertCircle className={`h-10 w-10 ${isDarkMode ? "text-red-400" : "text-red-500"}`} />
      <p className={`mt-3 text-base font-bold ${isDarkMode ? "text-red-300" : "text-red-600"}`}>Gagal Memuat Chart</p>
      <p className={`mt-1 text-sm ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>{message}</p>
    </div>
  </div>
);

export default function SeksiDashboard() {
  const handleLogout = useLogout();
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

  const { dashboardData, loading, error } = useSeksiDashboard({
    onUnauthorized: handleLogout,
    year,
    month,
  });

  const getMonthName = (monthNum) => {
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", 
                    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return months[monthNum - 1] || "";
  };

  const downloadAsCSV = useCallback(() => {
    if (!dashboardData) return;

    const filterText = `Filter: ${year ? `Tahun ${year}` : 'Semua Tahun'}${month ? `, ${getMonthName(parseInt(month))}` : ', Semua Bulan'}`;
    
    let csvContent = "Dashboard Service Desk - Seksi\n";
    csvContent += filterText + "\n";
    csvContent += `Tanggal Export: ${new Date().toLocaleString('id-ID')}\n\n`;

    // Summary Statistics
    csvContent += "RINGKASAN TIKET\n";
    csvContent += "Kategori,Jumlah\n";
    csvContent += `Tiket Baru,${dashboardData.ticketCount?.newTicket || 0}\n`;
    csvContent += `Tiket Diproses,${dashboardData.ticketCount?.onProgress || 0}\n`;
    csvContent += `Tiket Selesai,${dashboardData.ticketCount?.complete || 0}\n`;
    csvContent += `Total Tiket,${dashboardData.ticketCount?.totalTicket || 0}\n\n`;

    // Ticket by Category
    csvContent += "TIKET BERDASARKAN KATEGORI\n";
    csvContent += "Kategori,Jumlah\n";
    if (dashboardData.ticketCategory) {
      Object.entries(dashboardData.ticketCategory).forEach(([key, value]) => {
        csvContent += `${key},${value.total}\n`;
      });
    }
    csvContent += "\n";

    // SLA Performance
    csvContent += "PERFORMA SLA\n";
    csvContent += "Status,Jumlah\n";
    if (dashboardData.slaPerformance) {
      csvContent += `Tercapai,${dashboardData.slaPerformance.met || 0}\n`;
      csvContent += `Tidak Tercapai,${dashboardData.slaPerformance.notmet || 0}\n`;
      csvContent += `Dalam Proses,${dashboardData.slaPerformance.onprogress || 0}\n`;
    }
    csvContent += "\n";

    // Monthly Statistics
    if (dashboardData.ticketStatistic?.labels) {
      csvContent += "STATISTIK BULANAN\n";
      csvContent += "Bulan,Insiden,Permintaan,Pembaruan,Kepegawaian\n";
      dashboardData.ticketStatistic.labels.forEach((label, index) => {
        const incident = dashboardData.ticketStatistic.datasets.incident?.[index] || 0;
        const request = dashboardData.ticketStatistic.datasets.request?.[index] || 0;
        const renewal = dashboardData.ticketStatistic.datasets.renewal?.[index] || 0;
        const staffing = dashboardData.ticketStatistic.datasets.staffing?.[index] || 0;
        csvContent += `${label},${incident},${request},${renewal},${staffing}\n`;
      });
    }

    // Create and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const filename = `Dashboard_Seksi_${year || 'All'}_${month || 'All'}_${new Date().getTime()}.csv`;
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setShowDownloadMenu(false);
  }, [dashboardData, year, month]);

  const downloadAsXLSX = useCallback(() => {
    if (!dashboardData) {
      alert("Data belum tersedia untuk diunduh");
      return;
    }

    const workbook = XLSX.utils.book_new();
    const exportTimestamp = new Date().toLocaleString("id-ID");
    const selectedFilter = {
      tahun: year || "Semua Tahun",
      bulan: month ? getMonthName(parseInt(month)) : "Semua Bulan",
    };

    // Sheet 1: Ringkasan
    const summarySheetData = [
      ["Dashboard Service Desk - Seksi"],
      ["Tanggal Export", exportTimestamp],
      ["Filter Tahun", selectedFilter.tahun],
      ["Filter Bulan", selectedFilter.bulan],
      [],
      ["RINGKASAN TIKET"],
      ["Kategori", "Jumlah"],
      ["Tiket Baru", dashboardData.ticketCount?.newTicket || 0],
      ["Tiket Diproses", dashboardData.ticketCount?.onProgress || 0],
      ["Tiket Selesai", dashboardData.ticketCount?.complete || 0],
      ["Total Tiket", dashboardData.ticketCount?.totalTicket || 0],
      [],
      ["STATISTIK TIKET"],
      ["Status", "Jumlah"],
      ["Baru", dashboardData.ticketCount?.newTicket || 0],
      ["Diproses", dashboardData.ticketCount?.onProgress || 0],
      ["Selesai", dashboardData.ticketCount?.complete || 0],
    ];

    // Add Kategori Tiket to summary
    if (dashboardData.ticketCategory && Object.keys(dashboardData.ticketCategory).length > 0) {
      summarySheetData.push([]);
      summarySheetData.push(["KATEGORI TIKET TERATAS"]);
      summarySheetData.push(["Kategori", "Jumlah"]);
      Object.entries(dashboardData.ticketCategory).forEach(([key, value]) => {
        summarySheetData.push([key, value.total || 0]);
      });
    }

    // Add Performa SLA to summary
    if (dashboardData.slaPerformance) {
      summarySheetData.push([]);
      summarySheetData.push(["PERFORMA SLA"]);
      summarySheetData.push(["Status SLA", "Jumlah"]);
      summarySheetData.push(["Tercapai", dashboardData.slaPerformance.met || 0]);
      summarySheetData.push(["Tidak Tercapai", dashboardData.slaPerformance.not_met || dashboardData.slaPerformance.notmet || 0]);
      summarySheetData.push(["Dalam Proses", dashboardData.slaPerformance.onprogress || 0]);
    }

    // Add Statistik Bulanan to summary
    if (dashboardData.ticketStatistic?.labels && dashboardData.ticketStatistic.labels.length > 0) {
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

    const summarySheet = XLSX.utils.aoa_to_sheet(summarySheetData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Ringkasan");

    // Sheet 2: Statistik Tiket (Pie Chart Data)
    const statusSheetData = [
      ["Status", "Jumlah"],
      ["Baru", dashboardData.ticketCount?.newTicket || 0],
      ["Diproses", dashboardData.ticketCount?.onProgress || 0],
      ["Selesai", dashboardData.ticketCount?.complete || 0],
    ];
    const statusSheet = XLSX.utils.aoa_to_sheet(statusSheetData);
    XLSX.utils.book_append_sheet(workbook, statusSheet, "Statistik Tiket");

    // Sheet 3: Statistik Bulanan (Multi-line Chart Data)
    if (dashboardData.ticketStatistic?.labels) {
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

    // Sheet 4: Kategori Tiket (Bar Chart Data)
    if (dashboardData.ticketCategory) {
      const categorySheetData = [["Kategori", "Jumlah"]];
      Object.entries(dashboardData.ticketCategory).forEach(([key, value]) => {
        categorySheetData.push([key, value.total || 0]);
      });
      const categorySheet = XLSX.utils.aoa_to_sheet(categorySheetData);
      XLSX.utils.book_append_sheet(workbook, categorySheet, "Kategori Tiket");
    }

    // Sheet 5: Performa SLA (Pie Chart Data)
    if (dashboardData.slaPerformance) {
      const slaSheetData = [
        ["Status SLA", "Jumlah"],
        ["Tercapai", dashboardData.slaPerformance.met || 0],
        ["Tidak Tercapai", dashboardData.slaPerformance.not_met || dashboardData.slaPerformance.notmet || 0],
        ["Dalam Proses", dashboardData.slaPerformance.onprogress || 0],
      ];
      const slaSheet = XLSX.utils.aoa_to_sheet(slaSheetData);
      XLSX.utils.book_append_sheet(workbook, slaSheet, "Performa SLA");
    }

    const filename = `Dashboard_Seksi_${year || "All"}_${month || "All"}_${new Date().getTime()}.xlsx`;
    XLSX.writeFile(workbook, filename);

    setShowDownloadMenu(false);
  }, [dashboardData, year, month]);

  const downloadAsPDF = useCallback(async () => {
    if (!dashboardData) {
      alert("Data belum tersedia untuk diunduh");
      return;
    }

    try {
      await exportSeksiToPDF(dashboardData, year, month, isDarkMode);
    } catch (error) {
      console.error("Error exporting Seksi dashboard PDF:", error);
      alert(`Terjadi kesalahan saat membuat PDF: ${error?.message || error}`);
    }

    setShowDownloadMenu(false);
  }, [dashboardData, year, month, isDarkMode]);

  const { links, actions } = useMemo(
    () =>
      getNavbarVariant("seksi", {
        onLogout: handleLogout,
        toggleDarkMode,
        isDarkMode,
      }),
    [handleLogout, toggleDarkMode, isDarkMode]
  );

  // --- Data Transformation ---
  const statusPieData = useMemo(() => {
    if (!dashboardData?.ticketCount) return [];
    const { newTicket, onProgress, complete } = dashboardData.ticketCount;
    return [
      { name: "Baru", value: newTicket || 0 },
      { name: "Diproses", value: onProgress || 0 },
      { name: "Selesai", value: complete || 0 },
    ].filter(item => item.value > 0);
  }, [dashboardData]);

  const categoryBarData = useMemo(() => {
    if (!dashboardData?.ticketCategory) return [];
    return Object.entries(dashboardData.ticketCategory).map(([key, value]) => ({
      name: key,
      value: value.total,
    }));
  }, [dashboardData]);

  const slaPieData = useMemo(() => {
    if (!dashboardData?.slaPerformance) return [];
    const { met, not_met, notmet, onprogress } = dashboardData.slaPerformance;
    return [
      { name: "Tercapai", value: met || 0 },
      { name: "Tidak Tercapai", value: not_met || notmet || 0 },
      { name: "Dalam Proses", value: onprogress || 0 },
    ];
  }, [dashboardData]);

  const monthlyChartData = useMemo(() => {
    if (!dashboardData?.ticketStatistic) return [];
    const { labels, datasets } = dashboardData.ticketStatistic;
    return labels.map((label, index) => ({
      name: label,
      Insiden: datasets.incident?.[index] || 0,
      Permintaan: datasets.request?.[index] || 0,
      Pembaruan: datasets.renewal?.[index] || 0,
      Kepegawaian: datasets.staffing?.[index] || 0,
    }));
  }, [dashboardData]);

  return (
    <div className={`font-sans min-h-screen transition-colors duration-500 ${
      isDarkMode ? "bg-gray-950 text-gray-100" : "bg-gray-50 text-gray-900"
    }`}>
      <div
        className="relative"
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "top center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {isDarkMode && (
          <div className="absolute inset-0 bg-black/40 pointer-events-none" />
        )}
        
        <div className="relative z-10">
          <Navbar links={links} activeLink="/seksi" actions={actions} isDarkMode={isDarkMode} />
          <div className="container mx-auto px-4 mt-8 md:mt-12 pb-8">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              <h1 className={`text-3xl md:text-5xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>Dashboard Seksi</h1>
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
        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <DashboardStatCard
            title="Tiket Baru"
            value={dashboardData?.ticketCount?.newTicket || 0}
            color="bg-indigo-400"
            icon={<Ticket className="h-5 w-5 text-white" />}
            isDarkMode={isDarkMode}
          />
          <DashboardStatCard
            title="Tiket Diproses"
            value={dashboardData?.ticketCount?.onProgress || 0}
            color="bg-yellow-400"
            icon={<Loader2 className="h-5 w-5 text-white" />}
            isDarkMode={isDarkMode}
          />
          <DashboardStatCard
            title="Tiket Selesai"
            value={dashboardData?.ticketCount?.complete || 0}
            color="bg-green-400"
            icon={<CheckCircle2 className="h-5 w-5 text-white" />}
            isDarkMode={isDarkMode}
          />
          <DashboardStatCard
            title="Total Tiket"
            value={dashboardData?.ticketCount?.totalTicket || 0}
            color="bg-purple-400"
            icon={<ClipboardList className="h-5 w-5 text-white" />}
            isDarkMode={isDarkMode}
          />
        </div>

        {/* Charts */}
        {loading ? (
          <ChartSectionLoader isDarkMode={isDarkMode} />
        ) : error ? (
          <ChartSectionError message={error} isDarkMode={isDarkMode} />
        ) : (
          <div className="grid grid-cols-1 gap-8 mb-8 lg:grid-cols-3 lg:auto-rows-fr">
            <div className="lg:col-span-2">
              <MultiLineChart
                  title="Statistik Tiket Bulanan"
                  data={monthlyChartData}
                  lines={[
                    { name: "Insiden", dataKey: "Insiden", color: "#EF4444" },
                    { name: "Permintaan", dataKey: "Permintaan", color: "#3B82F6" },
                    { name: "Pembaruan", dataKey: "Pembaruan", color: "#10B981" },
                    { name: "Kepegawaian", dataKey: "Kepegawaian", color: "#8B5CF6" },
                  ]}
                  xAxisKey="name"
                  isDarkMode={isDarkMode}
                />
            </div>
            <PieChartComponent
              title="Statistik Tiket"
              data={statusPieData}
              colors={["#3B82F6", "#F97316", "#22C55E"]}
              showColorInfo
              isDarkMode={isDarkMode}
            />
            <div className="lg:col-span-2">
              <VerticalBarChart
                title="Kategori Tiket Teratas"
                data={categoryBarData}
                dataKey="value"
                xAxisKey="name"
                colors={["#EF4444", "#F87171", "#DC2626", "#B91C1C"]}
                showLegend={false}
                showXAxisTicks={false}
                isDarkMode={isDarkMode}
              />
            </div>
            <PieChartComponent
              title="Performa SLA"
              data={slaPieData}
              colors={["#14B8A6", "#F43F5E", "#F97316"]}
              showColorInfo
              isDarkMode={isDarkMode}
            />
          </div>
        )}
      </main>
    </div>
  );
}
