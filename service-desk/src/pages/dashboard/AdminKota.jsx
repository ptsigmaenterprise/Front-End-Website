import React, { useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar.jsx";
import {
  Download,
  ClipboardList,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2,
  FileText,
} from "lucide-react";
import * as XLSX from "xlsx";
import DashboardStatCard from "../../components/ui/DashboardStatCard.jsx";
import FilterDropdown from "../../components/ui/FilterDropdown.jsx";
import PieChartComponent from "../../components/charts/PieChart.jsx";
import VerticalBarChart from "../../components/charts/VerticalBarChart.jsx";
import { buildMonthOptions, buildYearOptions } from "../../data/filterOptions.js";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";
import { useLogout } from "../../hooks/useLogout.js";
import { useAdminKotaDashboard } from "../../hooks/useAdminKotaDashboard.js";
import { exportAdminKotaToPDF } from "../../utils/pdfExport.js";

const YEAR_OPTIONS = buildYearOptions({
  includeAllOption: false,
  asNumber: true,
});

const MONTH_OPTIONS = buildMonthOptions({
  includeAllOption: true,
  asNumber: true,
});

export default function AdminKotaDashboard() {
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

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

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

  const handleUnauthorized = useCallback(() => {
    navigate("/login");
  }, [navigate]);

  const { dashboardData, loading, error } = useAdminKotaDashboard({
    onUnauthorized: handleUnauthorized,
    year: selectedYear,
    month: selectedMonth,
  });

  const { links: navLinks, actions: navActions } = useMemo(
    () => getNavbarVariant("admin-kota", { 
      onLogout: handleLogout,
      toggleDarkMode,
      isDarkMode
    }),
    [handleLogout, toggleDarkMode, isDarkMode]
  );

  const ticketCounts = dashboardData?.ticketCounts || {};
  const slaPerformance = dashboardData?.slaPerformance || {};
  const ticketDistribution = dashboardData?.ticketDistributionByOpd || [];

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
    
    let csvContent = "Dashboard Admin Kota\n";
    csvContent += filterText + "\n";
    csvContent += `Tanggal Export: ${new Date().toLocaleString('id-ID')}\n\n`;

    // Summary Statistics
    csvContent += "RINGKASAN TIKET\n";
    csvContent += "Kategori,Jumlah\n";
    csvContent += `Total Tiket,${ticketCounts.allTicket || 0}\n`;
    csvContent += `Eskalasi,${ticketCounts.escalation || 0}\n\n`;

    // SLA Performance
    csvContent += "PERFORMA SLA\n";
    csvContent += "Status,Jumlah\n";
    csvContent += `SLA Tercapai,${slaPerformance.met || 0}\n`;
    csvContent += `SLA Tidak Tercapai,${slaPerformance.not_met || 0}\n`;
    csvContent += `Dalam Proses,${slaPerformance.onprogress || 0}\n\n`;

    // Ticket Distribution by OPD
    if (ticketDistribution.length > 0) {
      csvContent += "DISTRIBUSI TIKET PER OPD\n";
      csvContent += "Nama OPD,Jumlah Tiket\n";
      ticketDistribution.forEach((opd) => {
        const opdName = opd.opd_name === "Belum Terdaftar" ? "Masyarakat" : opd.opd_name;
        csvContent += `"${opdName}",${opd.total_tiket || 0}\n`;
      });
    }

    // Create and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const filename = `Dashboard_AdminKota_${selectedYear || 'All'}_${selectedMonth || 'All'}_${new Date().getTime()}.csv`;
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setShowDownloadMenu(false);
  }, [dashboardData, ticketCounts, slaPerformance, ticketDistribution, selectedYear, selectedMonth, getMonthName]);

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
      ["Dashboard Admin Kota"],
      ["Tanggal Export", exportTimestamp],
      ["Filter Tahun", selectedFilter.tahun],
      ["Filter Bulan", selectedFilter.bulan],
      [],
      ["RINGKASAN TIKET"],
      ["Kategori", "Jumlah"],
      ["Total Tiket", ticketCounts.allTicket || 0],
      ["Eskalasi", ticketCounts.escalation || 0],
      [],
      ["KINERJA SLA"],
      ["Status", "Jumlah"],
      ["SLA Tercapai", slaPerformance.met || 0],
      ["SLA Tidak Tercapai", slaPerformance.not_met || 0],
      ["Dalam Proses", slaPerformance.onprogress || 0],
    ];

    // Add Distribusi Tiket per OPD to summary
    if (ticketDistribution.length > 0) {
      summarySheetData.push([]);
      summarySheetData.push(["DISTRIBUSI TIKET PER OPD"]);
      summarySheetData.push(["Nama OPD", "Jumlah Tiket"]);
      ticketDistribution.forEach((opd) => {
        const opdName = opd.opd_name === "Belum Terdaftar" ? "Masyarakat" : opd.opd_name;
        summarySheetData.push([opdName, opd.total_tiket || 0]);
      });
    }

    const summarySheet = XLSX.utils.aoa_to_sheet(summarySheetData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Ringkasan");

    // Sheet 2: Kinerja SLA (detailed)
    const slaSheetData = [
      ["Status", "Jumlah"],
      ["Tercapai", slaPerformance.met || 0],
      ["Tidak Tercapai", slaPerformance.not_met || 0],
      ["Dalam Proses", slaPerformance.onprogress || 0],
    ];
    const slaSheet = XLSX.utils.aoa_to_sheet(slaSheetData);
    XLSX.utils.book_append_sheet(workbook, slaSheet, "Kinerja SLA");

    // Sheet 3: Distribusi Tiket per OPD (detailed)
    if (ticketDistribution.length > 0) {
      const opdSheetData = [
        ["Nama OPD", "Jumlah Tiket"],
        ...ticketDistribution.map(opd => [
          opd.opd_name === "Belum Terdaftar" ? "Masyarakat" : opd.opd_name,
          opd.total_tiket || 0
        ])
      ];
      const opdSheet = XLSX.utils.aoa_to_sheet(opdSheetData);
      XLSX.utils.book_append_sheet(workbook, opdSheet, "Distribusi Tiket per OPD");
    }

    const filename = `Dashboard_AdminKota_${selectedYear || "All"}_${selectedMonth || "All"}_${new Date().getTime()}.xlsx`;
    XLSX.writeFile(workbook, filename);

    setShowDownloadMenu(false);
  }, [dashboardData, ticketCounts, slaPerformance, ticketDistribution, selectedYear, selectedMonth, getMonthName]);

  const downloadAsPDF = useCallback(async () => {
    if (!dashboardData) {
      alert("Data belum tersedia untuk diunduh");
      return;
    }
    
    try {
      console.log('Starting PDF export...', { dashboardData, selectedYear, selectedMonth, isDarkMode });
      await exportAdminKotaToPDF(dashboardData, selectedYear, selectedMonth, isDarkMode);
      console.log('PDF export completed!');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Terjadi kesalahan saat membuat PDF: ' + error.message);
    }
    
    setShowDownloadMenu(false);
  }, [dashboardData, selectedYear, selectedMonth, isDarkMode]);

  const slaData = useMemo(() => [
    { name: "Tercapai", value: slaPerformance.met || 0 },
    { name: "Tidak Tercapai", value: slaPerformance.not_met || 0 },
    { name: "Dalam Proses", value: slaPerformance.onprogress || 0 },
  ].filter(item => item.value > 0), [slaPerformance]);

  const opdDistributionData = useMemo(() => 
    ticketDistribution.map(item => ({
      name: item.opd_name === "Belum Terdaftar" ? "Masyarakat" : item.opd_name,
      value: item.total_tiket,
    })), [ticketDistribution]);

  return (
    <div className={`font-sans min-h-screen transition-colors duration-500 ${
      isDarkMode ? "bg-gray-900" : "bg-gray-50"
    }`}>
      <div
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "top center",
          backgroundRepeat: "no-repeat",
        }}
        className="pb-8"
      >
        <Navbar
          links={navLinks}
          activeLink="/admin-kota"
          actions={navActions}
          isDarkMode={isDarkMode}
        />
        <div className="container mx-auto px-4 mt-8 md:mt-12">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <h1 className={`text-3xl md:text-5xl font-bold ${
              isDarkMode ? "text-indigo-400" : "text-indigo-500"
            }`}>
              Dashboard Admin Kota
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

      <main className="container mx-auto px-4 mt-10 pb-12">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className={`h-12 w-12 animate-spin mx-auto ${
                isDarkMode ? "text-indigo-400" : "text-indigo-500"
              }`} />
              <p className={`mt-4 ${
                isDarkMode ? "text-gray-300" : "text-gray-600"
              }`}>
                Memuat data dashboard...
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <p className={`text-lg ${
                isDarkMode ? "text-red-400" : "text-red-500"
              }`}>
                {error}
              </p>
              <button
                onClick={() => window.location.reload()}
                className={`mt-4 px-4 py-2 rounded-lg transition-colors ${
                  isDarkMode
                    ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                    : "bg-indigo-500 hover:bg-indigo-600 text-white"
                }`}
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
                value={ticketCounts.allTicket || 0}
                color="bg-purple-400"
                icon={<ClipboardList className="h-5 w-5 text-white" />}
                isDarkMode={isDarkMode}
              />
              <DashboardStatCard
                title="Eskalasi"
                value={ticketCounts.escalation || 0}
                color="bg-yellow-400"
                icon={<AlertTriangle className="h-5 w-5 text-white" />}
                isDarkMode={isDarkMode}
              />
              <DashboardStatCard
                title="SLA Tercapai"
                value={slaPerformance.met || 0}
                color="bg-green-400"
                icon={<CheckCircle2 className="h-5 w-5 text-white" />}
                isDarkMode={isDarkMode}
              />
              <DashboardStatCard
                title="SLA Tidak Tercapai"
                value={slaPerformance.not_met || 0}
                color="bg-red-400"
                icon={<XCircle className="h-5 w-5 text-white" />}
                isDarkMode={isDarkMode}
              />
            </div>

            <div className="grid grid-cols-1 gap-8 mb-8 lg:grid-cols-2">
              <PieChartComponent
                title="Kinerja SLA"
                data={slaData}
                colors={["#10B981", "#EF4444", "#F59E0B"]}
                minHeight={300}
                isDarkMode={isDarkMode}
              />
              <VerticalBarChart
                title="Distribusi Tiket per OPD"
                data={opdDistributionData}
                dataKey="value"
                xAxisKey="name"
                colors={["#6366F1"]}
                showLegend={false}
                minHeight={300}
                isDarkMode={isDarkMode}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
