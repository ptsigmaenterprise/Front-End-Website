import React, { useState, useMemo } from "react";
import {
  Loader2,
  AlertCircle,
  Download,
  Timer,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
} from "lucide-react";
import * as XLSX from "xlsx";

import Navbar from "../../components/layout/Navbar.jsx";
import FilterDropdown from "../../components/ui/FilterDropdown.jsx";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";
import { useSlaDashboard } from "../../hooks/useSlaDashboard.js";
import DashboardStatCard from "../../components/ui/DashboardStatCard.jsx";
import PieChart from "../../components/charts/PieChart.jsx";
import MultiLineChart from "../../components/charts/MultiLineChart.jsx";
import BarChart from "../../components/charts/BarChart.jsx";
import SlaWarningTable from "../../components/tables/SlaWarningTable.jsx";
import OldestTicketsTable from "../../components/tables/OldestTicketsTable.jsx";
import ChartCard from "../../components/ui/ChartCard.jsx";
import MultiStatCard from "../../components/ui/MultiStatCard.jsx";
import { Activity } from "lucide-react";
import { useLogout } from "../../hooks/useLogout.js";
import { buildMonthOptions, buildYearOptions } from "../../data/filterOptions.js";
import { exportSLAToPDF } from "../../utils/pdfExport.js";

const YEAR_OPTIONS = buildYearOptions({
  includeAllOption: false,
  asNumber: true,
});

const MONTH_OPTIONS = buildMonthOptions({
  includeAllOption: true,
  asNumber: true,
});

const MainContentLoader = ({ isDarkMode }) => (
  <div className="flex flex-col justify-center items-center py-20">
    <Loader2 className={`animate-spin h-10 w-10 ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`} />
    <p className={`mt-3 text-base ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Memuat data dashboard SLA...</p>
  </div>
);

const ErrorDisplay = ({ message, isDarkMode }) => (
  <div className={`flex flex-col justify-center items-center h-screen ${isDarkMode ? "bg-gray-950" : "bg-gray-50"}`}>
    <div className={`flex flex-col items-center p-8 border-l-4 ${isDarkMode ? "bg-red-900/30 border-red-700 text-red-300" : "bg-red-100 border-red-500 text-red-700"}`}>
      <AlertCircle className="h-8 w-8 mb-4" />
      <p className="text-lg font-bold">Gagal Memuat Data</p>
      <p className="text-sm">{message}</p>
    </div>
  </div>
);

const getProgressColor = (percentage) => {
  if (percentage > 100) return "bg-red-500";
  if (percentage > 80) return "bg-yellow-500";
  return "bg-green-500";
};

const formatTimeRemaining = (timeString) => {
  if (!timeString) return "-";
  if (timeString.startsWith("-")) {
    return <span className="text-red-600 font-semibold">Terlambat</span>;
  }
  const parts = timeString.split(" day");
  if (parts.length > 1) {
    return `${parts[0]} hari lagi`;
  }
  return timeString.split('.')[0];
};

const timeAgo = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " tahun yang lalu";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " bulan yang lalu";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " hari yang lalu";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " jam yang lalu";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " menit yang lalu";
  return Math.floor(seconds) + " detik yang lalu";
};

export default function SLADashboard() {
  const handleLogout = useLogout();
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState("");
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

  const { dashboardData, loading, error } = useSlaDashboard({
    onUnauthorized: handleLogout,
    year,
    month,
  });

  const getMonthName = React.useCallback((monthNum) => {
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", 
                    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return months[monthNum - 1] || "";
  }, []);

  const downloadAsCSV = React.useCallback(() => {
    if (!dashboardData) {
      alert("Data belum tersedia untuk diunduh");
      return;
    }

    const filterText = `Filter: ${year ? `Tahun ${year}` : 'Semua Tahun'}${month ? `, ${getMonthName(parseInt(month))}` : ', Semua Bulan'}`;
    
    let csvContent = "Dashboard SLA\n";
    csvContent += filterText + "\n";
    csvContent += `Tanggal Export: ${new Date().toLocaleString('id-ID')}\n\n`;

    // Summary Statistics
    csvContent += "RINGKASAN TIKET\n";
    csvContent += "Kategori,Jumlah\n";
    csvContent += `Total Tiket,${dashboardData.ticketCount?.totalTicket || 0}\n`;
    csvContent += `Tiket Baru,${dashboardData.ticketCount?.newTicket || 0}\n`;
    csvContent += `Tiket Diproses,${dashboardData.ticketCount?.onProgress || 0}\n`;
    csvContent += `Tiket Selesai,${dashboardData.ticketCount?.complete || 0}\n\n`;

    // SLA Performance
    csvContent += "PERFORMA SLA\n";
    csvContent += "Status,Jumlah,Persentase\n";
    csvContent += `SLA Tercapai,${dashboardData.slaPerformance?.met || 0},${dashboardData.slaPerformance?.metPercentage || 0}%\n`;
    csvContent += `SLA Tidak Tercapai,${dashboardData.slaPerformance?.not_met || 0},${dashboardData.slaPerformance?.notMetPercentage || 0}%\n\n`;

    // Technician Workload
    if (dashboardData.technicianWorkload?.length > 0) {
      csvContent += "BEBAN KERJA TEKNISI\n";
      csvContent += "Nama Teknisi,Jumlah Tiket\n";
      dashboardData.technicianWorkload.forEach((tech) => {
        csvContent += `${tech.technician_name},${tech.workload_count}\n`;
      });
      csvContent += "\n";
    }

    // Section Workload
    if (dashboardData.sectionWorkload?.length > 0) {
      csvContent += "BEBAN KERJA SEKSI\n";
      csvContent += "Nama Seksi,Jumlah Tiket\n";
      dashboardData.sectionWorkload.forEach((section) => {
        csvContent += `${section.section_name},${section.workload_count}\n`;
      });
    }

    // Create and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const filename = `Dashboard_SLA_${year || 'All'}_${month || 'All'}_${new Date().getTime()}.csv`;
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setShowDownloadMenu(false);
  }, [dashboardData, year, month, getMonthName]);

  const downloadAsXLSX = React.useCallback(() => {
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

    const formatTime = (seconds) => {
      if (isNaN(seconds) || seconds === 0) return "0 Menit";
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      let result = "";
      if (hours > 0) result += `${hours} Jam `;
      if (minutes > 0) result += `${minutes} Menit`;
      return result.trim() || "0 Menit";
    };

    // Sheet 1: Ringkasan
    const summarySheetData = [
      ["Dashboard SLA"],
      ["Tanggal Export", exportTimestamp],
      ["Filter Tahun", selectedFilter.tahun],
      ["Filter Bulan", selectedFilter.bulan],
      [],
      ["WAKTU RATA-RATA"],
      ["Metrik", "Nilai"],
      ["Waktu Rata-rata Respon (MTTA)", formatTime(dashboardData.avgTime?.mttaTimeToProcess || 0)],
      ["Waktu Rata-rata Penyelesaian", formatTime(dashboardData.avgTime?.avgCompletionTime || 0)],
      [],
      ["KINERJA SLA"],
      ["Status", "Jumlah"],
      ["Tercapai", dashboardData.slaPerformance?.met || 0],
      ["Tidak Tercapai", dashboardData.slaPerformance?.notmet || 0],
      ["Berjalan", dashboardData.slaPerformance?.onprogress || 0],
      [],
      ["PERSENTASE KINERJA SLA"],
      ["Status", "Persentase"],
      ["SLA Tercapai", `${dashboardData.slaPerformance?.metPercentage || 0}%`],
      ["SLA Tidak Tercapai", `${dashboardData.slaPerformance?.notMetPercentage || 0}%`],
    ];

    // Add Beban Kerja Teknisi to summary
    if (dashboardData.technicianWorkload?.length > 0) {
      summarySheetData.push([]);
      summarySheetData.push(["BEBAN KERJA TEKNISI"]);
      summarySheetData.push(["Nama Teknisi", "Jumlah Tiket"]);
      dashboardData.technicianWorkload.forEach(tech => {
        summarySheetData.push([tech.technician_name, tech.workload_count]);
      });
    }

    // Add Beban Kerja Seksi to summary
    if (dashboardData.sectionWorkload?.length > 0) {
      summarySheetData.push([]);
      summarySheetData.push(["BEBAN KERJA SEKSI"]);
      summarySheetData.push(["Nama Seksi", "Jumlah Tiket"]);
      dashboardData.sectionWorkload.forEach(section => {
        summarySheetData.push([section.section_name, section.workload_count]);
      });
    }

    // Add Peringatan SLA to summary
    if (dashboardData.ticketSLAWarning?.length > 0) {
      summarySheetData.push([]);
      summarySheetData.push(["TIKET MENDEKATI SLA"]);
      summarySheetData.push(["Kode Tiket", "Nama Tiket", "Progress (%)", "Sisa Waktu"]);
      dashboardData.ticketSLAWarning.forEach(warning => {
        summarySheetData.push([
          warning.ticket_code,
          warning.ticket_name,
          warning.progress_percentage.toFixed(0),
          warning.time_remaining
        ]);
      });
    }

    // Add Tiket Aktif Terlama to summary
    const oldestTickets = dashboardData.activeOldestTickets 
      ? [...(dashboardData.activeOldestTickets.incident || []), ...(dashboardData.activeOldestTickets.request || [])]
          .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
      : [];
    
    if (oldestTickets.length > 0) {
      summarySheetData.push([]);
      summarySheetData.push(["TIKET AKTIF TERLAMA"]);
      summarySheetData.push(["Kode", "Nama", "Departemen", "Tanggal Dibuat"]);
      oldestTickets.forEach(ticket => {
        summarySheetData.push([
          ticket.code,
          ticket.name,
          ticket.department,
          ticket.created_at ? new Date(ticket.created_at).toLocaleDateString("id-ID") : "-"
        ]);
      });
    }

    const summarySheet = XLSX.utils.aoa_to_sheet(summarySheetData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Ringkasan");

    // Sheet 2: Statistik Bulanan
    if (dashboardData.ticketStatistic?.labels) {
      const statsSheetData = [
        ["Bulan", "Diajukan", "Diproses", "Ditolak", "Ditinjau", "Dibuka Kembali", "Diubah", "Selesai", "Ditutup"],
        ...dashboardData.ticketStatistic.labels.map((label, index) => [
          label,
          dashboardData.ticketStatistic.datasets.sumbitted?.[index] || 0,
          dashboardData.ticketStatistic.datasets.process?.[index] || 0,
          dashboardData.ticketStatistic.datasets.rejected?.[index] || 0,
          dashboardData.ticketStatistic.datasets.review?.[index] || 0,
          dashboardData.ticketStatistic.datasets.reopen?.[index] || 0,
          dashboardData.ticketStatistic.datasets.change?.[index] || 0,
          dashboardData.ticketStatistic.datasets.complete?.[index] || 0,
          dashboardData.ticketStatistic.datasets.closed?.[index] || 0,
        ])
      ];
      const statsSheet = XLSX.utils.aoa_to_sheet(statsSheetData);
      XLSX.utils.book_append_sheet(workbook, statsSheet, "Statistik Bulanan");
    }

    // Sheet 3: Beban Kerja Teknisi (detailed)
    if (dashboardData.technicianWorkload?.length > 0) {
      const techSheetData = [
        ["Nama Teknisi", "Jumlah Tiket"],
        ...dashboardData.technicianWorkload.map(tech => [
          tech.technician_name,
          tech.workload_count
        ])
      ];
      const techSheet = XLSX.utils.aoa_to_sheet(techSheetData);
      XLSX.utils.book_append_sheet(workbook, techSheet, "Beban Kerja Teknisi");
    }

    // Sheet 4: Beban Kerja Seksi (detailed)
    if (dashboardData.sectionWorkload?.length > 0) {
      const sectionSheetData = [
        ["Nama Seksi", "Jumlah Tiket"],
        ...dashboardData.sectionWorkload.map(section => [
          section.section_name,
          section.workload_count
        ])
      ];
      const sectionSheet = XLSX.utils.aoa_to_sheet(sectionSheetData);
      XLSX.utils.book_append_sheet(workbook, sectionSheet, "Beban Kerja Seksi");
    }

    // Sheet 5: Peringatan SLA (detailed)
    if (dashboardData.ticketSLAWarning?.length > 0) {
      const warningSheetData = [
        ["Kode Tiket", "Nama Tiket", "Progress (%)", "Sisa Waktu"],
        ...dashboardData.ticketSLAWarning.map(warning => [
          warning.ticket_code,
          warning.ticket_name,
          warning.progress_percentage.toFixed(0),
          warning.time_remaining
        ])
      ];
      const warningSheet = XLSX.utils.aoa_to_sheet(warningSheetData);
      XLSX.utils.book_append_sheet(workbook, warningSheet, "Peringatan SLA");
    }

    // Sheet 6: Tiket Aktif Terlama (detailed)
    if (oldestTickets.length > 0) {
      const oldestSheetData = [
        ["Kode", "Nama", "Departemen", "Tanggal Dibuat"],
        ...oldestTickets.map(ticket => [
          ticket.code,
          ticket.name,
          ticket.department,
          ticket.created_at ? new Date(ticket.created_at).toLocaleDateString("id-ID") : "-"
        ])
      ];
      const oldestSheet = XLSX.utils.aoa_to_sheet(oldestSheetData);
      XLSX.utils.book_append_sheet(workbook, oldestSheet, "Tiket Aktif Terlama");
    }

    const filename = `Dashboard_SLA_${year || "All"}_${month || "All"}_${new Date().getTime()}.xlsx`;
    XLSX.writeFile(workbook, filename);

    setShowDownloadMenu(false);
  }, [dashboardData, year, month, getMonthName]);

  const downloadAsPDF = React.useCallback(async () => {
    if (!dashboardData) {
      alert("Data belum tersedia untuk diunduh");
      return;
    }
    
    try {
      console.log('Starting PDF export...', { dashboardData, year, month, isDarkMode });
      await exportSLAToPDF(dashboardData, year, month, isDarkMode);
      console.log('PDF export completed!');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Terjadi kesalahan saat membuat PDF: ' + error.message);
    }
    
    setShowDownloadMenu(false);
  }, [dashboardData, year, month, isDarkMode]);

  const { links, actions } = useMemo(
    () => getNavbarVariant("admin-opd", { onLogout: handleLogout, toggleDarkMode, isDarkMode }),
    [handleLogout, toggleDarkMode, isDarkMode]
  );

  const slaPerformanceData = useMemo(() => {
    if (!dashboardData?.slaPerformance) return [];
    const { metPercentage, notMetPercentage } = dashboardData.slaPerformance;
    return [
      { name: "SLA Tercapai", value: metPercentage || 0, color: "#22C55E" },
      {
        name: "SLA Tdk Tercapai",
        value: notMetPercentage || 0,
        color: "#EF4444",
      },
    ];
  }, [dashboardData]);

  const ticketStatsData = useMemo(() => {
    if (!dashboardData?.ticketStatistic) return [];
    const { labels, datasets } = dashboardData.ticketStatistic;
    return labels.map((label, index) => ({
      name: label,
      Diajukan: datasets.sumbitted[index] || 0,
      Diproses: datasets.process[index] || 0,
      Ditolak: datasets.rejected[index] || 0,
      Ditinjau: datasets.review[index] || 0,
      "Dibuka Kembali": datasets.reopen[index] || 0,
      Diubah: datasets.change[index] || 0,
      Selesai: datasets.complete[index] || 0,
      Ditutup: datasets.closed[index] || 0,
    }));
  }, [dashboardData]);

  const technicianWorkloadData = useMemo(() => {
    if (
      !dashboardData?.technicianWorkload ||
      dashboardData.technicianWorkload.length === 0
    )
      return [];

    const workloads = dashboardData.technicianWorkload.map(
      (item) => item.workload_count
    );
    const maxWorkload = Math.max(...workloads);

    return dashboardData.technicianWorkload.map((item) => ({
      label: item.technician_name,
      value: item.workload_count,
      total: maxWorkload > 0 ? maxWorkload : 1,
      color: "bg-indigo-500",
    }));
  }, [dashboardData]);

  const sectionWorkloadData = useMemo(() => {
    if (
      !dashboardData?.sectionWorkload ||
      dashboardData.sectionWorkload.length === 0
    )
      return [];

    const workloads = dashboardData.sectionWorkload.map(
      (item) => item.workload_count
    );
    const maxWorkload = Math.max(...workloads);

    return dashboardData.sectionWorkload.map((item) => ({
      label: item.section_name,
      value: item.workload_count,
      total: maxWorkload > 0 ? maxWorkload : 1,
      color: "bg-blue-500",
    }));
  }, [dashboardData]);

  const oldestTickets = useMemo(() => {
    if (!dashboardData?.activeOldestTickets) return [];
    const { incident = [], request = [] } = dashboardData.activeOldestTickets;
    return [...incident, ...request].sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    );
  }, [dashboardData]);

  const formatTime = (seconds) => {
    if (isNaN(seconds) || seconds === 0) return "0 Menit";
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    let result = "";
    if (hours > 0) result += `${hours} Jam `;
    if (minutes > 0) result += `${minutes} Menit`;
    return result.trim() || "0 Menit";
  };

  if (error && !dashboardData) {
    return <ErrorDisplay message={error} isDarkMode={isDarkMode} />;
  }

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
          <Navbar links={links} activeLink="/dashboard/sla" actions={actions} isDarkMode={isDarkMode} />
          <div className="container mx-auto px-4 mt-12">
            <div className="flex justify-between items-center">
              <h1 className={`text-5xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                Dashboard Kinerja SLA
              </h1>
              <div className="flex items-center space-x-4">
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
        {loading ? (
          <MainContentLoader isDarkMode={isDarkMode} />
        ) : error ? (
          <div className={`mb-4 flex items-center gap-3 rounded-lg border px-4 py-3 text-sm ${isDarkMode ? "border-red-700 bg-red-900/30 text-red-300" : "border-red-300 bg-red-50 text-red-800"}`}>
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Row 1 - Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <DashboardStatCard
                title="Waktu Rata-rata Respon (MTTA)"
                value={formatTime(dashboardData.avgTime?.mttaTimeToProcess)}
                icon={<Timer />}
                color="bg-blue-500"
                isDarkMode={isDarkMode}
              />
              <DashboardStatCard
                title="Waktu Rata-rata Penyelesaian"
                value={formatTime(dashboardData.avgTime?.avgCompletionTime)}
                icon={<CheckCircle />}
                color="bg-green-500"
                isDarkMode={isDarkMode}
              />
            </div>

            {/* Row 2 - Kinerja SLA */}
            <BarChart
              title="Kinerja SLA"
              data={[
                {
                  label: "Tercapai",
                  value: dashboardData.slaPerformance?.met || 0,
                  total: (dashboardData.slaPerformance?.met || 0) + (dashboardData.slaPerformance?.notmet || 0) + (dashboardData.slaPerformance?.onprogress || 0),
                  color: "bg-green-500"
                },
                {
                  label: "Tidak Tercapai",
                  value: dashboardData.slaPerformance?.notmet || 0,
                  total: (dashboardData.slaPerformance?.met || 0) + (dashboardData.slaPerformance?.notmet || 0) + (dashboardData.slaPerformance?.onprogress || 0),
                  color: "bg-red-500"
                },
                {
                  label: "Berjalan",
                  value: dashboardData.slaPerformance?.onprogress || 0,
                  total: (dashboardData.slaPerformance?.met || 0) + (dashboardData.slaPerformance?.notmet || 0) + (dashboardData.slaPerformance?.onprogress || 0),
                  color: "bg-yellow-500"
                }
              ]}
              isDarkMode={isDarkMode}
            />

            {/* Row 3 - Statistics and Performance */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <MultiLineChart
                  title="Statistik Tiket Bulanan"
                  data={ticketStatsData}
                  lines={[
                    { name: "Diajukan", dataKey: "Diajukan", color: "#3B82F6" },    // Blue
                    { name: "Diproses", dataKey: "Diproses", color: "#F97316" },      // Orange
                    { name: "Ditolak", dataKey: "Ditolak", color: "#EF4444" },    // Red
                    { name: "Ditinjau", dataKey: "Ditinjau", color: "#FBBF24" },        // Amber
                    { name: "Dibuka Kembali", dataKey: "Dibuka Kembali", color: "#A855F7" },        // Purple
                    { name: "Diubah", dataKey: "Diubah", color: "#EC4899" },        // Pink
                    { name: "Selesai", dataKey: "Selesai", color: "#22C55E" },    // Green
                    { name: "Ditutup", dataKey: "Ditutup", color: "#6B7280" },        // Gray
                  ]}
                  xAxisKey="name"
                  isDarkMode={isDarkMode}
                />
              </div>
              <div className="lg:col-span-1">
                <PieChart
                  title="Persentase Kinerja SLA"
                  data={slaPerformanceData}
                  isDarkMode={isDarkMode}
                />
              </div>
            </div>

            {/* Row 4 - Workload */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <BarChart
                title="Beban Kerja Teknisi"
                data={technicianWorkloadData}
                isDarkMode={isDarkMode}
              />
              <BarChart 
                title="Beban Kerja Seksi" 
                data={sectionWorkloadData}
                isDarkMode={isDarkMode}
              />
            </div>

            {/* Row 5 - Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChartCard title="Tiket Mendekati SLA" icon={<AlertTriangle className="text-yellow-500" />} isDarkMode={isDarkMode}>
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
                      {dashboardData.ticketSLAWarning && dashboardData.ticketSLAWarning.length > 0 ? (
                        dashboardData.ticketSLAWarning.map((warning, index) => (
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
                            Tidak ada tiket yang mendekati SLA
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </ChartCard>

              <ChartCard title="Tiket Aktif Terlama" icon={<Clock className="text-orange-500" />} isDarkMode={isDarkMode}>
                <div className="overflow-x-auto max-h-96 overflow-y-auto">
                  <table className="w-full text-left text-sm">
                    <thead className={`sticky top-0 ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
                      <tr className={`border-b ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
                        <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Kode</th>
                        <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Nama</th>
                        <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Departemen</th>
                        <th className={`py-2 px-3 font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Waktu</th>
                      </tr>
                    </thead>
                    <tbody>
                      {oldestTickets && oldestTickets.length > 0 ? (
                        oldestTickets.map((ticket, index) => (
                          <tr key={index} className={`border-b ${isDarkMode ? "border-gray-700 hover:bg-gray-700" : "border-gray-200 hover:bg-gray-50"}`}>
                            <td className={`py-2 px-3 font-mono text-xs ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`}>
                              {ticket.code}
                            </td>
                            <td className={`py-2 px-3 truncate max-w-[120px] ${isDarkMode ? "text-gray-300" : "text-gray-900"}`} title={ticket.name}>
                              {ticket.name}
                            </td>
                            <td className={`py-2 px-3 text-xs ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
                              {ticket.department}
                            </td>
                            <td className={`py-2 px-3 text-xs ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                              {timeAgo(ticket.created_at)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className={`py-8 text-center ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                            Tidak ada tiket aktif
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </ChartCard>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
