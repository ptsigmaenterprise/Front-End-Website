import React, { useState, useMemo } from "react";
import {
  Loader2,
  AlertCircle,
  Download,
  FileText,
  BookOpen,
  CheckCircle,
  Zap,
  TrendingUp,
  Star,
  Eye,
} from "lucide-react";
import * as XLSX from "xlsx";

import Navbar from "../../components/layout/Navbar.jsx";
import FilterDropdown from "../../components/ui/FilterDropdown.jsx";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";
import { useKualitasLayananDashboard } from "../../hooks/useKualitasLayananDashboard.js";
import DashboardStatCard from "../../components/ui/DashboardStatCard.jsx";
import ChartCard from "../../components/ui/ChartCard.jsx";
import { useLogout } from "../../hooks/useLogout.js";
import { buildMonthOptions, buildYearOptions } from "../../data/filterOptions.js";
import { exportKualitasLayananToPDF } from "../../utils/pdfExport.js";

const YEAR_OPTIONS = buildYearOptions({
  includeAllOption: false,
  asNumber: true,
});

const MONTH_OPTIONS = buildMonthOptions({
  includeAllOption: true,
  asNumber: true,
});

const MainContentLoader = ({ isDarkMode = false }) => (
  <div className="flex flex-col justify-center items-center py-20">
    <Loader2 className={`animate-spin h-10 w-10 ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`} />
    <p className={`mt-3 text-base ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Memuat data kualitas layanan...</p>
  </div>
);

const ErrorDisplay = ({ message, isDarkMode = false }) => (
  <div className={`flex flex-col justify-center items-center h-screen ${isDarkMode ? "bg-gray-950" : "bg-gray-50"}`}>
    <div className={`flex flex-col items-center p-8 border-l-4 ${isDarkMode ? "bg-red-900/30 border-red-700 text-red-300" : "bg-red-100 border-red-500 text-red-700"}`}>
      <AlertCircle className="h-8 w-8 mb-4" />
      <p className="text-lg font-bold">Gagal Memuat Data</p>
      <p className="text-sm">{message}</p>
    </div>
  </div>
);

const RatingBar = ({ label, value, maxValue = 5, isDarkMode = false }) => {
  const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;
  return (
    <div className="flex items-center gap-4">
      <span className={`text-sm w-40 truncate ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>{label}</span>
      <div className={`flex-1 rounded-full h-3 ${isDarkMode ? "bg-gray-700" : "bg-gray-200"}`}>
        <div
          className="bg-yellow-400 h-3 rounded-full transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className={`text-sm font-semibold w-12 text-right ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
        {value.toFixed(1)}
      </span>
    </div>
  );
};

const TopArticlesTable = ({ articles, isDarkMode = false }) => {
  if (!articles || articles.length === 0) {
    return (
      <div className={`text-center py-8 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
        Tidak ada data artikel
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className={`border-b ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
            <th className={`text-left py-3 px-4 text-sm font-semibold ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
              #
            </th>
            <th className={`text-left py-3 px-4 text-sm font-semibold ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
              Nama Artikel
            </th>
            <th className={`text-right py-3 px-4 text-sm font-semibold ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
              Dilihat
            </th>
          </tr>
        </thead>
        <tbody>
          {articles.map((article, index) => (
            <tr
              key={article.article_id}
              className={`border-b ${isDarkMode ? "border-gray-700 hover:bg-gray-700" : "border-gray-100 hover:bg-gray-50"}`}
            >
              <td className={`py-3 px-4 text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>{index + 1}</td>
              <td className={`py-3 px-4 text-sm ${isDarkMode ? "text-gray-300" : "text-gray-800"}`}>
                {article.article_name}
              </td>
              <td className="py-3 px-4 text-sm text-right">
                <span className={`inline-flex items-center gap-1 font-medium ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`}>
                  <Eye className="h-4 w-4" />
                  {article.view_count}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default function KualitasLayanan() {
  const handleLogout = useLogout();
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState("");
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem("isDarkMode");
    if (saved !== null) {
      return JSON.parse(saved);
    }
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  });

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const newValue = !prev;
      localStorage.setItem("isDarkMode", JSON.stringify(newValue));
      if (newValue) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      return newValue;
    });
  };

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDownloadMenu && !event.target.closest('.relative')) {
        setShowDownloadMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDownloadMenu]);

  const { dashboardData, loading, error } = useKualitasLayananDashboard({
    onUnauthorized: handleLogout,
    year,
    month,
  });

  const { links, actions } = useMemo(
    () => getNavbarVariant("admin-opd", { onLogout: handleLogout, toggleDarkMode, isDarkMode }),
    [handleLogout, isDarkMode]
  );

  const articleEffectiveness = dashboardData?.articleEffectiveness?.[0] || {
    total_closed: 0,
    instant_closed: 0,
    effectiveness_rate: 0,
  };

  const avgRating = dashboardData?.avgFeedbackRating || {
    service_satisfaction: 0,
    response_speed: 0,
    solution_clarity: 0,
    hospitality: 0,
    ease_of_process: 0,
    overall: 0,
  };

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
    
    let csvContent = "Dashboard Kualitas Layanan\n";
    csvContent += filterText + "\n";
    csvContent += `Tanggal Export: ${new Date().toLocaleString('id-ID')}\n\n`;

    // Article Effectiveness
    csvContent += "EFEKTIVITAS KNOWLEDGE BASE\n";
    csvContent += "Metrik,Nilai\n";
    csvContent += `Total Tiket Ditutup,${articleEffectiveness.total_closed || 0}\n`;
    csvContent += `Ditutup Instan (via KB),${articleEffectiveness.instant_closed || 0}\n`;
    csvContent += `Tingkat Efektivitas KB,${articleEffectiveness.effectiveness_rate || 0}%\n\n`;

    // Top Articles
    if (dashboardData.topArticleData?.length > 0) {
      csvContent += "ARTIKEL TERPOPULER\n";
      csvContent += "Peringkat,Nama Artikel,Jumlah Dilihat\n";
      dashboardData.topArticleData.forEach((article, index) => {
        csvContent += `${index + 1},"${article.article_name || '-'}",${article.view_count || 0}\n`;
      });
      csvContent += "\n";
    }

    // Feedback Rating
    csvContent += "RATA-RATA RATING FEEDBACK\n";
    csvContent += "Kategori,Rating (dari 5)\n";
    csvContent += `Kepuasan Layanan,${avgRating.service_satisfaction.toFixed(1)}\n`;
    csvContent += `Kecepatan Respon,${avgRating.response_speed.toFixed(1)}\n`;
    csvContent += `Kejelasan Solusi,${avgRating.solution_clarity.toFixed(1)}\n`;
    csvContent += `Keramahan,${avgRating.hospitality.toFixed(1)}\n`;
    csvContent += `Kemudahan Proses,${avgRating.ease_of_process.toFixed(1)}\n`;
    csvContent += `Rating Keseluruhan,${avgRating.overall.toFixed(1)}\n`;

    // Create and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const filename = `Dashboard_KualitasLayanan_${year || 'All'}_${month || 'All'}_${new Date().getTime()}.csv`;
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setShowDownloadMenu(false);
  }, [dashboardData, articleEffectiveness, avgRating, year, month, getMonthName]);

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

    // Sheet 1: Ringkasan
    const summarySheetData = [
      ["Dashboard Kualitas Layanan"],
      ["Tanggal Export", exportTimestamp],
      ["Filter Tahun", selectedFilter.tahun],
      ["Filter Bulan", selectedFilter.bulan],
      [],
      ["EFEKTIVITAS KNOWLEDGE BASE"],
      ["Metrik", "Nilai"],
      ["Total Tiket Ditutup", articleEffectiveness.total_closed || 0],
      ["Ditutup Instan (via KB)", articleEffectiveness.instant_closed || 0],
      ["Tingkat Efektivitas KB", `${articleEffectiveness.effectiveness_rate || 0}%`],
      [],
      ["RATA-RATA RATING FEEDBACK"],
      ["Kategori", "Rating (dari 5)"],
      ["Kepuasan Layanan", avgRating.service_satisfaction.toFixed(1)],
      ["Kecepatan Respon", avgRating.response_speed.toFixed(1)],
      ["Kejelasan Solusi", avgRating.solution_clarity.toFixed(1)],
      ["Keramahan", avgRating.hospitality.toFixed(1)],
      ["Kemudahan Proses", avgRating.ease_of_process.toFixed(1)],
      ["Rating Keseluruhan", avgRating.overall.toFixed(1)],
    ];

    // Add Top Articles to summary
    if (dashboardData.topArticleData?.length > 0) {
      summarySheetData.push([]);
      summarySheetData.push(["ARTIKEL TERPOPULER (TOP 3)"]);
      summarySheetData.push(["Peringkat", "Nama Artikel", "Jumlah Dilihat"]);
      dashboardData.topArticleData.slice(0, 3).forEach((article, index) => {
        summarySheetData.push([
          index + 1,
          article.article_name || "-",
          article.view_count || 0
        ]);
      });
    }

    const summarySheet = XLSX.utils.aoa_to_sheet(summarySheetData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Ringkasan");

    // Sheet 2: Artikel Terpopuler (detailed)
    if (dashboardData.topArticleData?.length > 0) {
      const articlesSheetData = [
        ["Peringkat", "Nama Artikel", "Jumlah Dilihat"],
        ...dashboardData.topArticleData.map((article, index) => [
          index + 1,
          article.article_name || "-",
          article.view_count || 0
        ])
      ];
      const articlesSheet = XLSX.utils.aoa_to_sheet(articlesSheetData);
      XLSX.utils.book_append_sheet(workbook, articlesSheet, "Artikel Terpopuler");
    }

    // Sheet 3: Rating Feedback (detailed)
    const ratingSheetData = [
      ["Kategori", "Rating (dari 5)"],
      ["Kepuasan Layanan", avgRating.service_satisfaction.toFixed(1)],
      ["Kecepatan Respon", avgRating.response_speed.toFixed(1)],
      ["Kejelasan Solusi", avgRating.solution_clarity.toFixed(1)],
      ["Keramahan", avgRating.hospitality.toFixed(1)],
      ["Kemudahan Proses", avgRating.ease_of_process.toFixed(1)],
      ["Rating Keseluruhan", avgRating.overall.toFixed(1)],
    ];
    const ratingSheet = XLSX.utils.aoa_to_sheet(ratingSheetData);
    XLSX.utils.book_append_sheet(workbook, ratingSheet, "Rating Feedback");

    const filename = `Dashboard_KualitasLayanan_${year || "All"}_${month || "All"}_${new Date().getTime()}.xlsx`;
    XLSX.writeFile(workbook, filename);

    setShowDownloadMenu(false);
  }, [dashboardData, articleEffectiveness, avgRating, year, month, getMonthName]);

  const downloadAsPDF = React.useCallback(async () => {
    if (!dashboardData) {
      alert("Data belum tersedia untuk diunduh");
      return;
    }

    try {
      await exportKualitasLayananToPDF(dashboardData, year, month, isDarkMode);
    } catch (error) {
      console.error("Error exporting Kualitas Layanan PDF:", error);
      alert(`Terjadi kesalahan saat membuat PDF: ${error?.message || error}`);
    }

    setShowDownloadMenu(false);
  }, [dashboardData, year, month, isDarkMode]);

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
          <Navbar
            links={links}
            activeLink="/dashboard/kualitas-layanan"
            actions={actions}
            isDarkMode={isDarkMode}
          />
          <div className="container mx-auto px-4 mt-12">
            <div className="flex justify-between items-center">
              <h1 className={`text-5xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                Dashboard Kualitas Layanan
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Row 1 - Article Effectiveness Stats */}
            <DashboardStatCard
              title="Total Tiket Ditutup"
              value={articleEffectiveness.total_closed}
              icon={<CheckCircle />}
              color="bg-green-500"
              isDarkMode={isDarkMode}
            />
            <DashboardStatCard
              title="Ditutup Instan (via KB)"
              value={articleEffectiveness.instant_closed}
              icon={<Zap />}
              color="bg-yellow-500"
              isDarkMode={isDarkMode}
            />
            <DashboardStatCard
              title="Tingkat Efektivitas KB"
              value={`${articleEffectiveness.effectiveness_rate}%`}
              icon={<TrendingUp />}
              color="bg-indigo-500"
              isDarkMode={isDarkMode}
            />

            {/* Row 2 - Top Articles & Feedback Rating */}
            <div className="lg:col-span-2">
              <ChartCard title="Artikel Terpopuler" icon={<BookOpen />} isDarkMode={isDarkMode}>
                <TopArticlesTable articles={dashboardData?.topArticleData?.slice(0, 3)} isDarkMode={isDarkMode} />
              </ChartCard>
            </div>

            <div className="lg:col-span-1">
              <ChartCard title="Rata-rata Rating Feedback" icon={<Star />} isDarkMode={isDarkMode}>
                <div className="space-y-4 py-2">
                  <RatingBar
                    label="Kepuasan Layanan"
                    value={avgRating.service_satisfaction}
                    isDarkMode={isDarkMode}
                  />
                  <RatingBar
                    label="Kecepatan Respon"
                    value={avgRating.response_speed}
                    isDarkMode={isDarkMode}
                  />
                  <RatingBar
                    label="Kejelasan Solusi"
                    value={avgRating.solution_clarity}
                    isDarkMode={isDarkMode}
                  />
                  <RatingBar
                    label="Keramahan"
                    value={avgRating.hospitality}
                    isDarkMode={isDarkMode}
                  />
                  <RatingBar
                    label="Kemudahan Proses"
                    value={avgRating.ease_of_process}
                    isDarkMode={isDarkMode}
                  />
                  <div className={`pt-4 border-t ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-semibold ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
                        Rating Keseluruhan
                      </span>
                      <div className="flex items-center gap-2">
                        <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
                        <span className={`text-2xl font-bold ${isDarkMode ? "text-gray-200" : "text-gray-800"}`}>
                          {avgRating.overall.toFixed(1)}
                        </span>
                        <span className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>/ 5</span>
                      </div>
                    </div>
                  </div>
                </div>
              </ChartCard>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
