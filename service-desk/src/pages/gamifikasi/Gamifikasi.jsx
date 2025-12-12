import React from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar.jsx";
import GamifikasiCard from "../../components/gamifikasi/GamifikasiCard.jsx";
import {
  DEFAULT_LAYOUT,
  getNavbarVariant,
} from "../../data/navbarVariants.jsx";
import { Sun, Moon, User, Target, Loader2 } from "lucide-react";
import { PieChart, Pie, Cell } from "recharts";
import { useLogout } from "../../hooks/useLogout.js";
import { getSessionValue } from "../../utils/session.js";
import { useGamification } from "../../hooks/useGamification.js";

// Helper function to convert time string (HH:MM:SS) to seconds
const timeToSeconds = (timeStr) => {
  if (!timeStr || timeStr === "00:00:00") return 0;
  const parts = timeStr.split(':');
  if (parts.length !== 3) return 0;
  const hours = parseInt(parts[0]) || 0;
  const minutes = parseInt(parts[1]) || 0;
  const seconds = parseInt(parts[2]) || 0;
  return hours * 3600 + minutes * 60 + seconds;
};

// Helper function to convert seconds back to time string (HH:MM:SS)
const secondsToTime = (totalSeconds) => {
  if (totalSeconds === 0) return "00:00:00";
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

// Calculate average work time
const calculateAverageWorkTime = (techWorkTime) => {
  if (!techWorkTime) return "00:00:00";
  
  const priorities = ['Critical', 'High', 'Medium', 'Low'];
  const times = priorities.map(key => timeToSeconds(techWorkTime[key] || "00:00:00"));
  const validTimes = times.filter(time => time > 0);
  
  if (validTimes.length === 0) return "00:00:00";
  
  const totalSeconds = validTimes.reduce((sum, time) => sum + time, 0);
  const averageSeconds = Math.floor(totalSeconds / validTimes.length);
  
  return secondsToTime(averageSeconds);
};

export default function Gamifikasi() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const handleLogout = useLogout();
  const userName = getSessionValue("user_name", "User");
  
  const { gamificationData, loading, error } = useGamification({
    onUnauthorized: () => navigate("/login"),
  });
  
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  });

  const requestedLayout = searchParams.get("layout") || "teknisi";

  React.useEffect(() => {
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const toggleDarkMode = React.useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  const { key: layoutKey, links, actions } = React.useMemo(
    () =>
      getNavbarVariant(requestedLayout, {
        onLogout: handleLogout,
        toggleDarkMode,
        isDarkMode,
      }),
    [requestedLayout, handleLogout, toggleDarkMode, isDarkMode]
  );

  const navActions = React.useMemo(() => {
    const actionsToWrap = layoutKey === "masyarakat" ? actions : (
      React.isValidElement(actions) && actions.props.children 
        ? React.Children.toArray(actions.props.children)
        : actions
    );

    const updatedActions = Array.isArray(actionsToWrap) 
      ? actionsToWrap.map((action) => {
          if (React.isValidElement(action) && action.type.name === 'ProfileMenuButton') {
            return React.cloneElement(action, { variant: isDarkMode ? 'dark' : 'light' });
          }
          return action;
        })
      : actionsToWrap;

    if (Array.isArray(updatedActions)) {
      return <div className="flex items-center space-x-4">{updatedActions}</div>;
    }
    return updatedActions;
  }, [actions, isDarkMode, layoutKey]);

  return (
    <div
      className={`relative font-sans min-h-screen transition-colors duration-500 ${
        isDarkMode ? "bg-gray-950 text-gray-100" : "bg-gray-50 text-gray-900"
      }`}
    >
      {/* Background Layer */}
      <div
        className={`absolute inset-0 ${
          isDarkMode ? "opacity-20" : "opacity-100"
        }`}
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "cover",
          backgroundAttachment: "scroll",
        }}
      >
        <div
          className="absolute bottom-0 left-0 w-full h-1/3"
          style={{
            background: isDarkMode
              ? "linear-gradient(to top, rgba(30, 27, 75, 0.9), transparent)"
              : "linear-gradient(to top, rgba(79, 70, 229, 1), transparent)",
          }}
        ></div>
      </div>

      {/* Content Layer */}
      <div className="relative z-10">
        <Navbar
          links={links}
          activeLink="/gamifikasi"
          actions={navActions}
          isDarkMode={isDarkMode}
        />

        <main className="container mx-auto px-4 pt-6 pb-12">
          <div className="text-left mb-8">
            <h1
              className={`text-5xl font-bold ${
                isDarkMode ? "text-indigo-300" : "text-indigo-500"
              }`}
            >
              Game
            </h1>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <Loader2 className={`h-12 w-12 animate-spin mx-auto ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`} />
                <p className={`mt-4 ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>
                  Memuat data gamifikasi...
                </p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className={`mb-4 flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${isDarkMode ? "border-red-700 bg-red-900/30 text-red-300" : "border-red-300 bg-red-50 text-red-800"}`}>
              <span>{error}</span>
            </div>
          )}

          {/* Content */}
          {!loading && gamificationData && (
            <>

          {/* User Profile & Level Card */}
          <div className={`rounded-3xl p-6 mb-6 border-2 ${
            isDarkMode 
              ? "bg-gray-900/50 border-indigo-400/30" 
              : "bg-white/80 border-indigo-300"
          }`}>
            <div className="flex items-center justify-between gap-6">
              {/* User Info */}
              <div className="flex items-center gap-4">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center ${
                  isDarkMode ? "bg-indigo-500/80" : "bg-indigo-500"
                }`}>
                  <User className="w-10 h-10 text-white" />
                </div>
                <div>
                  <h2 className={`text-2xl font-bold ${
                    isDarkMode ? "text-indigo-300" : "text-indigo-500"
                  }`}>
                    {userName}
                  </h2>
                  <p className={`text-base ${
                    isDarkMode ? "text-indigo-300/70" : "text-indigo-400"
                  }`}>
                    Teknisi
                  </p>
                </div>
              </div>

              {/* Level Progress */}
              <div className={`flex-1 rounded-2xl p-4 border-2 ${
                isDarkMode 
                  ? "bg-gray-800/50 border-indigo-400/30" 
                  : "bg-indigo-50/80 border-indigo-200"
              }`}>
                <h3 className={`text-2xl font-bold mb-2 ${
                  isDarkMode ? "text-indigo-300" : "text-indigo-500"
                }`}>
                  Level : {gamificationData.achievements?.level_status || "Beginner"}
                </h3>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-gray-300 rounded-full h-6 overflow-hidden">
                    <div 
                      className="bg-indigo-500 h-full rounded-full flex items-center justify-end px-2"
                      style={{ width: `${gamificationData.slaPerformance?.meet || 0}%` }}
                    >
                      <span className="text-white font-semibold text-xs">
                        {gamificationData.slaPerformance?.meet?.toFixed(0) || 0}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 lg:grid-rows-2 gap-6">
            <GamifikasiCard
              title="Badges"
              isDarkMode={isDarkMode}
              className="lg:col-start-1 lg:row-start-1 h-full"
            >
              <div className="flex justify-start gap-3 flex-wrap">
                {(gamificationData.achievements?.badge || []).map((badge, index) => (
                  <div
                    key={index}
                    className={`rounded-xl p-3 flex flex-col items-center justify-center text-center border-2 w-20 border-indigo-500 ${
                      isDarkMode
                        ? "bg-gray-700/50"
                        : "bg-indigo-50"
                    }`}
                  >
                    <img 
                      src={badge.url} 
                      alt={badge.badge_name} 
                      className="w-10 h-10 mb-1 object-contain"
                    />
                    <p
                      className={`text-xs font-semibold whitespace-pre-line leading-tight text-indigo-500`}
                    >
                      {badge.badge_name}
                    </p>
                  </div>
                ))}
                {(!gamificationData.achievements?.badge || gamificationData.achievements.badge.length === 0) && (
                  <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                    Belum ada badge
                  </p>
                )}
              </div>
            </GamifikasiCard>

            <GamifikasiCard
              title="mission"
              isDarkMode={isDarkMode}
              className="lg:col-start-2 lg:row-start-1 h-full"
            >
              <div className="flex items-center gap-3 h-full py-2">
                <div className="flex-shrink-0">
                  <img 
                    src="/images/3dicons-target-front-color.png" 
                    alt="Mission"
                    className="w-16 h-16 object-contain"
                  />
                </div>
                <div className="flex-1">
                  <h4
                    className={`text-base font-bold mb-1.5 ${
                      isDarkMode ? "text-indigo-300" : "text-indigo-600"
                    }`}
                  >
                    Tiket yang harus diselesaikan
                  </h4>
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex-1 rounded-full h-5 overflow-hidden ${
                        isDarkMode ? "bg-gray-600" : "bg-gray-300"
                      }`}
                    >
                      <div
                        className="bg-indigo-500 h-full rounded-full"
                        style={{ 
                          width: `${gamificationData.target?.total > 0 
                            ? (gamificationData.target.completed / gamificationData.target.total * 100) 
                            : 0}%` 
                        }}
                      ></div>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        isDarkMode ? "text-indigo-300" : "text-indigo-600"
                      }`}
                    >
                      {gamificationData.target?.completed || 0}/{gamificationData.target?.total || 0}
                    </span>
                  </div>
                </div>
              </div>
            </GamifikasiCard>

            <GamifikasiCard
              title="Waktu Kerja Per Prioritas"
              isDarkMode={isDarkMode}
              className="lg:col-start-3 lg:row-start-1 lg:row-span-2 h-full"
            >
              <div className="space-y-2.5">
                {[
                  { label: "Critical", key: "Critical", color: "purple" },
                  { label: "High", key: "High", color: "red" },
                  { label: "Medium", key: "Medium", color: "yellow" },
                  { label: "Low", key: "Low", color: "green" },
                  { label: "Rata-rata", key: "Average", color: "blue", isCalculated: true },
                ].map((item, index) => {
                  const displayValue = item.isCalculated 
                    ? calculateAverageWorkTime(gamificationData.techWorkTime)
                    : (gamificationData.techWorkTime?.[item.key] || "00:00:00");
                  
                  return (
                    <div
                      key={index}
                      className={`rounded-xl p-3 flex items-center justify-between border-2 ${
                        isDarkMode
                          ? "bg-gray-700/50 border-indigo-400/30"
                          : "bg-indigo-50 border-indigo-200"
                      }`}
                    >
                      <span
                        className={`text-xl font-bold ${
                          isDarkMode ? "text-indigo-300" : "text-indigo-600"
                        }`}
                      >
                        {item.label}
                      </span>
                      <span
                        className={`text-lg font-bold ${
                          isDarkMode ? "text-indigo-300" : "text-indigo-600"
                        }`}
                      >
                        {displayValue}
                      </span>
                    </div>
                  );
                })}
              </div>
            </GamifikasiCard>

            <GamifikasiCard
              title="Statistik SLA"
              isDarkMode={isDarkMode}
              className="lg:col-start-1 lg:row-start-2 lg:col-span-2"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 py-3">
                {[
                  { 
                    label: "SLA Tercapai", 
                    value: `${gamificationData.slaPerformance?.meet?.toFixed(1) || 0}%`, 
                  },
                  { 
                    label: "SLA Tidak Tercapai", 
                    value: `${gamificationData.slaPerformance?.notMeet?.toFixed(1) || 0}%`, 
                  },
                ].map((stat, index) => {
                  const percentage = parseFloat(stat.value) || 0;
                  const chartData = [
                    { name: "value", value: percentage },
                    { name: "remaining", value: 100 - percentage },
                  ];
                  const COLORS = isDarkMode
                    ? ["#818cf8", "#374151"]
                    : ["#4f46e5", "#e5e7eb"];

                  return (
                    <div
                      key={index}
                      className={`px-2 flex items-center justify-between border-indigo-200 dark:border-indigo-400/30 ${
                        index === 0 ? "lg:border-r" : "lg:border-r-0"
                      }`}
                    >
                      <div>
                        <p
                          className={`text-base font-semibold whitespace-nowrap ${
                            isDarkMode
                              ? "text-indigo-300"
                              : "text-indigo-600"
                          }`}
                        >
                          {stat.label}
                        </p>
                      </div>
                      <div className="relative w-14 h-14 flex items-center justify-center">
                        <PieChart width={56} height={56}>
                          <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={18}
                            outerRadius={26}
                            fill="#8884d8"
                            paddingAngle={0}
                            dataKey="value"
                            startAngle={90}
                            endAngle={-270}
                            stroke="none"
                          >
                            {chartData.map((entry, i) => (
                              <Cell
                                key={`cell-${i}`}
                                fill={COLORS[i % COLORS.length]}
                              />
                            ))}
                          </Pie>
                        </PieChart>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span
                            className={`text-xs font-bold ${
                              isDarkMode
                                ? "text-indigo-300"
                                : "text-indigo-600"
                            }`}
                          >
                            {stat.value}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </GamifikasiCard>
          </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
