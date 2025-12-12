import React, { useCallback, useEffect } from "react";
import Navbar from "../../components/layout/Navbar.jsx";
import { Download, FileText } from "lucide-react";
import * as XLSX from "xlsx";
import ChartCard from "../../components/ui/ChartCard.jsx";
import FilterDropdown from "../../components/ui/FilterDropdown.jsx";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";
import { buildMonthOptions, buildYearOptions } from "../../data/filterOptions.js";
import { useLogout } from "../../hooks/useLogout.js";
import { exportBidangToPDF } from "../../utils/pdfExport.js";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/$/,
  ""
);

const fetchKBEffectiveness = async (year = "", month = "") => {
  try {
    // Build query params
    const params = new URLSearchParams();
    if (year) params.append("year", year);
    if (month) params.append("month", month);
    
    const queryString = params.toString();
    const url = `${API_BASE_URL}/api/dashboard/kb-effective${queryString ? `?${queryString}` : ''}`;
    
    const response = await fetch(url, {
      headers: {
        "Authorization": `Bearer ${localStorage.getItem("jwt_token")}`,
      },
    });
    if (!response.ok) throw new Error("Failed to fetch KB effectiveness data");
    return await response.json();
  } catch (error) {
    console.error("Error fetching KB effectiveness:", error);
    return null;
  }
};



const SemiCircleStat = ({ label, value, subtitle, color, isDarkMode = false }) => {
  const safeValue = Math.max(0, Math.min(value, 100));
  const radius = 60;
  const circumference = Math.PI * radius;
  const strokeDashoffset =
    circumference - (safeValue / 100) * circumference || 0;

  return (
    <div className="flex flex-col items-center justify-center space-y-3">
      <div className="relative w-48 h-28">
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
        <div className="absolute inset-x-0 flex justify-center" style={{ top: '60px' }}>
          <span className={`text-2xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
            {safeValue}%
          </span>
        </div>
      </div>
      <div className="h-12 flex items-center justify-center w-full px-2">
        <p className={`text-base font-semibold text-center leading-tight ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
          {label}
        </p>
      </div>
      {subtitle && (
        <p className={`text-sm text-center max-w-[12rem] ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default function BidangDashboard() {
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [showDownloadMenu, setShowDownloadMenu] = React.useState(false);
  const [year, setYear] = React.useState("");
  const [month, setMonth] = React.useState("");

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

  const [kbData, setKbData] = React.useState(null);
  const [loadingKB, setLoadingKB] = React.useState(true);

  React.useEffect(() => {
    const loadKBData = async () => {
      setLoadingKB(true);
      const data = await fetchKBEffectiveness(year, month);
      setKbData(data);
      setLoadingKB(false);
    };
    loadKBData();
  }, [year, month]);

  const yearOptions = React.useMemo(() => buildYearOptions({
    includeAllOption: true,
    asNumber: true,
  }), []);
  const monthOptions = React.useMemo(() => buildMonthOptions({
    includeAllOption: true,
    asNumber: true,
  }), []);
  const handleLogout = useLogout();

  const getMonthName = useCallback((monthNum) => {
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", 
                    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return months[monthNum - 1] || "";
  }, []);

  // Use API data if available, otherwise fallback to dummy data
  const articleEffectiveness = kbData?.articleEffectiveness?.[0];
  const avgFeedback = kbData?.avgFeedbackRating;

  const selfServicePercentage = articleEffectiveness?.effectiveness_rate || 0;
  const selfServiceSubtitle = articleEffectiveness
    ? `${articleEffectiveness.instant_closed} dari ${articleEffectiveness.total_closed} instant closed`
    : "Data tidak tersedia";

  const articleValidPercentage = avgFeedback?.solution_clarity || 0;
  const articleValidSubtitle = `Rating kejelasan solusi: ${articleValidPercentage.toFixed(1)}/5`;

  const positiveFeedbackPercentage = avgFeedback?.overall || 0;
  const positiveFeedbackSubtitle = `Rating kepuasan keseluruhan: ${positiveFeedbackPercentage.toFixed(1)}/5`;

  const knowledgeBaseStats = [
    {
      label: "Efektivitas Artikel",
      value: selfServicePercentage,
      subtitle: selfServiceSubtitle,
      color: "#6366F1",
    },
    {
      label: "Kejelasan Solusi",
      value: Math.min(articleValidPercentage * 20, 100),
      subtitle: articleValidSubtitle,
      color: "#10B981",
    },
    {
      label: "Kepuasan Keseluruhan",
      value: Math.min(positiveFeedbackPercentage * 20, 100),
      subtitle: positiveFeedbackSubtitle,
      color: "#F97316",
    },
  ];

  const downloadAsCSV = useCallback(() => {
    if (!kbData) {
      alert("Data belum tersedia untuk diunduh");
      return;
    }

    const filterText = `Filter: ${year ? `Tahun ${year}` : 'Semua Tahun'}${month ? `, ${getMonthName(parseInt(month))}` : ', Semua Bulan'}`;
    
    let csvContent = "Dashboard Knowledge Base - Bidang\n";
    csvContent += filterText + "\n";
    csvContent += `Tanggal Export: ${new Date().toLocaleString('id-ID')}\n\n`;

    // Efektivitas KB section
    csvContent += "STATISTIK EFEKTIVITAS KNOWLEDGE BASE\n";
    csvContent += "Metrik,Nilai,Keterangan\n";
    csvContent += `Efektivitas Artikel,${selfServicePercentage}%,"${selfServiceSubtitle}"\n`;
    csvContent += `Kejelasan Solusi,${articleValidPercentage.toFixed(1)}/5,"${articleValidSubtitle}"\n`;
    csvContent += `Kepuasan Keseluruhan,${positiveFeedbackPercentage.toFixed(1)}/5,"${positiveFeedbackSubtitle}"\n`;
    csvContent += "\n";

    // Artikel Populer section
    csvContent += "ARTIKEL POPULER (TOP 3)\n";
    csvContent += "Rank,Nama Artikel,Jumlah Views\n";
    const top3ArticlesCSV = (kbData.topArticleData || []).slice(0, 3);
    if (top3ArticlesCSV.length > 0) {
      top3ArticlesCSV.forEach((article, index) => {
        csvContent += `${index + 1},"${article.article_name}",${article.view_count}\n`;
      });
    } else {
      csvContent += ",Tidak ada data artikel,\n";
    }

    // Create and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const filename = `Dashboard_Bidang_${year || 'All'}_${month || 'All'}_${new Date().getTime()}.csv`;
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setShowDownloadMenu(false);
  }, [kbData, selfServicePercentage, selfServiceSubtitle, articleValidPercentage, articleValidSubtitle, positiveFeedbackPercentage, positiveFeedbackSubtitle, year, month, getMonthName]);

  const downloadAsXLSX = useCallback(() => {
    if (!kbData) {
      alert("Data belum tersedia untuk diunduh");
      return;
    }

    const workbook = XLSX.utils.book_new();
    const exportTimestamp = new Date().toLocaleString("id-ID");
    const selectedFilter = {
      tahun: year || "Semua Tahun",
      bulan: month ? getMonthName(parseInt(month)) : "Semua Bulan",
    };

    const metadataSheetData = [
      ["Dashboard Knowledge Base - Bidang"],
      ["Tanggal Export", exportTimestamp],
      ["Filter Tahun", selectedFilter.tahun],
      ["Filter Bulan", selectedFilter.bulan],
      [],
      ["Statistik Ringkas"],
      ["Metrik", "Nilai", "Keterangan"],
      [
        "Efektivitas Artikel",
        `${selfServicePercentage}%`,
        selfServiceSubtitle,
      ],
      [
        "Kejelasan Solusi",
        `${articleValidPercentage.toFixed(1)}/5`,
        articleValidSubtitle,
      ],
      [
        "Kepuasan Keseluruhan",
        `${positiveFeedbackPercentage.toFixed(1)}/5`,
        positiveFeedbackSubtitle,
      ],
      [],
      ["Artikel Populer (Top 3)"],
      ["Rank", "Nama Artikel", "Jumlah Views"],
    ];

    // Add top 3 articles to summary sheet
    const top3Articles = (kbData.topArticleData || []).slice(0, 3);
    if (top3Articles.length > 0) {
      top3Articles.forEach((article, index) => {
        metadataSheetData.push([
          index + 1,
          article.article_name || "-",
          article.view_count || 0,
        ]);
      });
    } else {
      metadataSheetData.push(["", "Tidak ada data artikel", ""]);
    }

    const metadataSheet = XLSX.utils.aoa_to_sheet(metadataSheetData);
    XLSX.utils.book_append_sheet(workbook, metadataSheet, "Ringkasan");

    const articleSheetData = [
      ["Rank", "Nama Artikel", "Jumlah Views"],
      ...(kbData.topArticleData || []).slice(0, 3).map((article, index) => [
        index + 1,
        article.article_name || "-",
        article.view_count || 0,
      ]),
    ];
    const articleSheet = XLSX.utils.aoa_to_sheet(articleSheetData);
    XLSX.utils.book_append_sheet(workbook, articleSheet, "Artikel Populer");

    const articleEffectivenessData = [
      ["Metrik", "Nilai"],
      [
        "Efektivitas (%)",
        articleEffectiveness?.effectiveness_rate !== undefined
          ? Number(articleEffectiveness.effectiveness_rate).toFixed(2)
          : "-",
      ],
      ["Instant Closed", articleEffectiveness?.instant_closed ?? "-"],
      ["Total Closed", articleEffectiveness?.total_closed ?? "-"],
    ];
    const effectSheet = XLSX.utils.aoa_to_sheet(articleEffectivenessData);
    XLSX.utils.book_append_sheet(workbook, effectSheet, "Efektivitas KB");

    const ratingSheetData = [
      ["Kategori", "Rating (1-5)"],
      ["Kepuasan Layanan", (avgFeedback?.service_satisfaction ?? 0).toFixed(1)],
      ["Kecepatan Respon", (avgFeedback?.response_speed ?? 0).toFixed(1)],
      ["Kejelasan Solusi", (avgFeedback?.solution_clarity ?? 0).toFixed(1)],
      ["Keramahan", (avgFeedback?.hospitality ?? 0).toFixed(1)],
      ["Kemudahan Proses", (avgFeedback?.ease_of_process ?? 0).toFixed(1)],
      ["Rating Keseluruhan", (avgFeedback?.overall ?? 0).toFixed(1)],
    ];

    const ratingSheet = XLSX.utils.aoa_to_sheet(ratingSheetData);
    XLSX.utils.book_append_sheet(workbook, ratingSheet, "Rating Feedback");

    const filename = `Dashboard_Bidang_${year || "All"}_${
      month || "All"
    }_${new Date().getTime()}.xlsx`;
    XLSX.writeFile(workbook, filename);

    setShowDownloadMenu(false);
  }, [
    kbData,
    selfServicePercentage,
    selfServiceSubtitle,
    articleValidPercentage,
    articleValidSubtitle,
    positiveFeedbackPercentage,
    positiveFeedbackSubtitle,
    articleEffectiveness,
    avgFeedback,
    year,
    month,
    getMonthName,
  ]);

  const downloadAsPDF = useCallback(async () => {
    if (!kbData) {
      alert("Data belum tersedia untuk diunduh");
      return;
    }
    
    try {
      console.log('Starting PDF export...', { kbData, year, month, isDarkMode });
      await exportBidangToPDF(kbData, year, month, isDarkMode);
      console.log('PDF export completed!');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Terjadi kesalahan saat membuat PDF: ' + error.message);
    }
    
    setShowDownloadMenu(false);
  }, [kbData, year, month, isDarkMode]);

  const { links: navLinks, actions: navActions } = React.useMemo(
    () => getNavbarVariant("bidang", { 
      onLogout: handleLogout,
      toggleDarkMode,
      isDarkMode
    }),
    [handleLogout, toggleDarkMode, isDarkMode]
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
        <Navbar links={navLinks} activeLink="/bidang" actions={navActions} isDarkMode={isDarkMode} />
        <div className="container mx-auto px-4 mt-8 md:mt-12">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <h1 className={`text-3xl md:text-5xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
              Dashboard Bidang
            </h1>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 w-full lg:w-auto">
              <FilterDropdown 
                placeholder="Tahun" 
                options={yearOptions} 
                value={year}
                onChange={(e) => setYear(e.target.value)}
                isDarkMode={isDarkMode} 
              />
              <FilterDropdown 
                placeholder="Bulan" 
                options={monthOptions} 
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                isDarkMode={isDarkMode} 
              />
              <div className="relative">
                <button 
                  onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                  disabled={!kbData}
                  className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors duration-300 ${
                    isDarkMode ? "bg-indigo-400 hover:bg-indigo-500 text-white" : "bg-indigo-500 hover:bg-indigo-600 text-white"
                  } ${!kbData ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Download size={20} />
                  <span className="hidden sm:inline">UNDUH</span>
                  <span className="sm:hidden">UNDUH</span>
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <ChartCard title="Artikel Populer" className="h-full" isDarkMode={isDarkMode}>
            <div className={`space-y-3 ${isDarkMode ? "bg-gray-800" : ""}`}>
              {loadingKB ? (
                <p className={isDarkMode ? "text-gray-400" : "text-gray-600"}>Memuat data...</p>
              ) : kbData?.topArticleData && kbData.topArticleData.length > 0 ? (
                <div className="space-y-6 mt-2">
                  {kbData.topArticleData.slice(0, 3).map((article, index) => {
                    const top3 = kbData.topArticleData.slice(0, 3);
                    const maxVal = Math.max(...top3.map((a) => a.view_count));
                    const percent = maxVal > 0 ? (article.view_count / maxVal) * 100 : 0;

                    return (
                      <div key={article.article_id}>
                        <div className="flex justify-between mb-2">
                          <span
                            className={`text-sm font-medium truncate max-w-[80%] ${
                              isDarkMode ? "text-gray-300" : "text-gray-700"
                            }`}
                            title={article.article_name}
                          >
                            {index + 1}. {article.article_name}
                          </span>
                          <span
                            className={`text-sm font-bold ${
                              isDarkMode ? "text-indigo-300" : "text-indigo-600"
                            }`}
                          >
                            {article.view_count}
                          </span>
                        </div>
                        <div
                          className={`w-full rounded-full h-3 ${
                            isDarkMode ? "bg-gray-700" : "bg-gray-200"
                          }`}
                        >
                          <div
                            className={`h-3 rounded-full transition-all duration-500 ${
                              isDarkMode ? "bg-indigo-500" : "bg-indigo-500"
                            }`}
                            style={{ width: `${percent}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className={isDarkMode ? "text-gray-400" : "text-gray-600"}>Tidak ada data artikel</p>
              )}
            </div>
          </ChartCard>
          <ChartCard title="Statistik Efektivitas Knowledgebase" className="h-full" isDarkMode={isDarkMode}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-2">
              {knowledgeBaseStats.map((item) => (
                <SemiCircleStat key={item.label} {...item} isDarkMode={isDarkMode} />
              ))}
            </div>
          </ChartCard>
        </div>
      </main>
    </div>
  );
}
