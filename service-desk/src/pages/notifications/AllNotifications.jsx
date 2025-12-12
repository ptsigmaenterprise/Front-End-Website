import React, { useState, useEffect } from "react";
import { ArrowLeft, Bell, CheckCheck, Circle, Loader, Filter, Tag, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  getNotifications,
  markAllAsRead,
} from "../../services/notificationService.js";
import { formatTimeAgo, getLabelColor, getLayoutByRole } from "../../utils/notificationHelper.js";
import { useNotificationNavigation } from "../../hooks/useNotificationNavigation.js";
import NotificationDetailPopup from "../../components/ui/NotificationDetailPopup.jsx";
import Navbar from "../../components/layout/Navbar.jsx";
import { getNavbarVariant, DEFAULT_LAYOUT } from "../../data/navbarVariants.jsx";
import { useLogout } from "../../hooks/useLogout.js";

const getUserId = () => {
  const userId = localStorage.getItem("user_id");
  if (userId) return userId;
  try {
    const userProfile = localStorage.getItem("user_profile");
    if (userProfile) {
      const profile = JSON.parse(userProfile);
      return profile.user_id || profile.id || null;
    }
  } catch (e) {
    console.error("Error parsing user_profile:", e);
  }
  return null;
};

export default function AllNotifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [filterType, setFilterType] = useState("all"); // all, unread, read
  const [filterLabel, setFilterLabel] = useState("all"); // all, info, warning, error, success, problem, ticket
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isLabelFilterOpen, setIsLabelFilterOpen] = useState(false);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) return JSON.parse(savedMode);
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const userId = getUserId();
  const userRole = localStorage.getItem("user_role");
  const handleLogout = useLogout();
  
  const isAdminKota = userRole === "admin_diskominfo" || userRole === "admin_kota";

  const {
    handleNavigateToTicket,
    handleNavigateToWarRoom,
    handleNavigateToProblem,
    handleNotificationClick
  } = useNotificationNavigation(userRole);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(prev => !prev);

  const resolvedLayout = React.useMemo(
    () => getLayoutByRole(userRole) || DEFAULT_LAYOUT,
    [userRole]
  );

  const { links, actions } = React.useMemo(
    () =>
      getNavbarVariant(resolvedLayout, {
        onLogout: handleLogout,
        toggleDarkMode,
        isDarkMode,
      }),
    [resolvedLayout, handleLogout, toggleDarkMode, isDarkMode]
  );

  useEffect(() => {
    if (!userId) return;
    
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        // Fetch more notifications for pagination support
        const data = await getNotifications(userId, 100);
        setNotifications(data || []);
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [userId]);

  const onNotificationClick = (notification) => {
    handleNotificationClick(
      notification, 
      setNotifications, 
      null, // No setUnreadCount needed here if we rely on global state or refresh, but local update is handled in setNotifications
      setSelectedNotification
    );
  };

  const handleMarkAllRead = async () => {
    if (!userId) return;
    try {
      await markAllAsRead(userId);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    // Filter by Read Status
    if (filterType === "unread" && notification.is_read) return false;
    if (filterType === "read" && !notification.is_read) return false;
    
    // Filter by Label/Category
    if (filterLabel !== "all") {
      const label = notification.notification_label?.toUpperCase() || "";
      if (label !== filterLabel) return false;
    }
    
    return true;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage);
  const paginatedNotifications = filteredNotifications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterType, filterLabel]);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? "bg-gray-950 text-gray-100" : "bg-gray-50 text-gray-900"}`}>
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "top center",
          opacity: isDarkMode ? 0.1 : 0.5,
        }}
      />

      <div className="relative z-10">
        <Navbar
          links={links}
          actions={actions}
          isDarkMode={isDarkMode}
          activeLink="/notifications"
        />

        <main className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => navigate(-1)}
                className={`p-2 rounded-full transition-colors ${isDarkMode ? "hover:bg-gray-800 text-gray-300" : "hover:bg-gray-200 text-gray-600"}`}
              >
                <ArrowLeft size={24} />
              </button>
              <h1 className={`text-3xl font-bold ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`}>Semua Notifikasi</h1>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Filter by Label */}
              <div className="relative">
                <button
                  onClick={() => setIsLabelFilterOpen(!isLabelFilterOpen)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm font-medium border ${
                    isDarkMode 
                      ? "bg-gray-800 border-indigo-700 text-indigo-300 hover:bg-gray-700" 
                      : "bg-white border-indigo-200 text-indigo-600 hover:bg-indigo-50"
                  }`}
                >
                  <Tag size={16} />
                  <span className="hidden sm:inline">
                    {filterLabel === "all" ? "Semua Label" : filterLabel}
                  </span>
                </button>
                
                {isLabelFilterOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-10"
                      onClick={() => setIsLabelFilterOpen(false)}
                    />
                    <div className={`absolute right-0 mt-2 w-56 rounded-lg shadow-xl border z-20 overflow-hidden ${
                      isDarkMode ? "bg-gray-800 border-indigo-700" : "bg-white border-indigo-100"
                    }`}>
                      {(isAdminKota
                        ? [
                            { value: "all", label: "Semua Label" },
                            { value: "TICKET", label: "TICKET" },
                            { value: "WAR_ROOM", label: "WAR_ROOM" },
                            { value: "FEEDBACK_REMINDER", label: "FEEDBACK_REMINDER" }
                          ]
                        : [
                            { value: "all", label: "Semua Label" },
                            { value: "TICKET", label: "TICKET" },
                            { value: "ARTICLE", label: "ARTICLE" },
                            { value: "WAR_ROOM", label: "WAR_ROOM" },
                            { value: "PROBLEM", label: "PROBLEM" },
                            { value: "GAMIFICATION", label: "GAMIFICATION" },
                            { value: "SLA_WARNING", label: "SLA_WARNING" },
                            { value: "FEEDBACK_REMINDER", label: "FEEDBACK_REMINDER" }
                          ]
                      ).map((option) => (
                        <button
                          key={option.value}
                          onClick={() => {
                            setFilterLabel(option.value);
                            setIsLabelFilterOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center justify-between ${
                            filterLabel === option.value
                              ? isDarkMode 
                                ? "bg-indigo-900/30 text-indigo-300" 
                                : "bg-indigo-50 text-indigo-600"
                              : isDarkMode
                                ? "text-gray-300 hover:bg-gray-700"
                                : "text-gray-600 hover:bg-indigo-50"
                          }`}
                        >
                          <span>{option.label}</span>
                          {filterLabel === option.value && <CheckCheck size={14} />}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Filter by Status */}
              <div className="relative">
                <button
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm font-medium border ${
                    isDarkMode 
                      ? "bg-gray-800 border-indigo-700 text-indigo-300 hover:bg-gray-700" 
                      : "bg-white border-indigo-200 text-indigo-600 hover:bg-indigo-50"
                  }`}
                >
                  <Filter size={16} />
                  <span>
                    {filterType === "all" ? "Semua" : filterType === "unread" ? "Belum Dibaca" : "Sudah Dibaca"}
                  </span>
                </button>
                
                {isFilterOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-10"
                      onClick={() => setIsFilterOpen(false)}
                    />
                    <div className={`absolute right-0 mt-2 w-48 rounded-lg shadow-xl border z-20 overflow-hidden ${
                      isDarkMode ? "bg-gray-800 border-indigo-700" : "bg-white border-indigo-100"
                    }`}>
                      {["all", "unread", "read"].map((type) => (
                        <button
                          key={type}
                          onClick={() => {
                            setFilterType(type);
                            setIsFilterOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center justify-between ${
                            filterType === type
                              ? isDarkMode 
                                ? "bg-indigo-900/30 text-indigo-300" 
                                : "bg-indigo-50 text-indigo-600"
                              : isDarkMode
                                ? "text-gray-300 hover:bg-gray-700"
                                : "text-gray-600 hover:bg-indigo-50"
                          }`}
                        >
                          <span>{type === "all" ? "Semua" : type === "unread" ? "Belum Dibaca" : "Sudah Dibaca"}</span>
                          {filterType === type && <CheckCheck size={14} />}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {notifications.some(n => !n.is_read) && (
                <button
                  onClick={handleMarkAllRead}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm font-medium border ${
                    isDarkMode 
                      ? "bg-indigo-900/30 border-indigo-700 text-indigo-300 hover:bg-indigo-900/50" 
                      : "bg-indigo-50 border-indigo-200 text-indigo-600 hover:bg-indigo-100"
                  }`}
                >
                  <CheckCheck size={16} />
                  <span className="hidden sm:inline">Tandai dibaca</span>
                </button>
              )}
            </div>
          </div>

          <div className={`rounded-xl shadow-lg border overflow-hidden ${isDarkMode ? "bg-gray-900 border-indigo-800" : "bg-white border-indigo-200"}`}>
            {loading ? (
              <div className="p-12 text-center">
                <Loader className="h-8 w-8 animate-spin mx-auto text-indigo-500" />
                <p className={`mt-4 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Memuat notifikasi...</p>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="p-12 text-center">
                <Bell className={`h-12 w-12 mx-auto mb-4 ${isDarkMode ? "text-gray-700" : "text-gray-300"}`} />
                <h3 className={`text-lg font-medium ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
                  {filterType === "all" 
                    ? "Tidak ada notifikasi" 
                    : filterType === "unread" 
                      ? "Tidak ada notifikasi baru" 
                      : "Tidak ada notifikasi yang sudah dibaca"}
                </h3>
                <p className={`mt-2 ${isDarkMode ? "text-gray-500" : "text-gray-500"}`}>
                  {filterType === "all" 
                    ? "Anda belum memiliki notifikasi apapun saat ini." 
                    : filterType === "unread"
                      ? "Anda sudah membaca semua notifikasi."
                      : "Belum ada riwayat notifikasi yang dibaca."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-indigo-100 dark:divide-indigo-800">
                {paginatedNotifications.map((notification) => (
                  <div
                    key={notification.notification_id}
                    onClick={() => onNotificationClick(notification)}
                    className={`p-4 sm:p-6 cursor-pointer transition-colors ${
                      isDarkMode 
                        ? (notification.is_read ? "bg-gray-900 hover:bg-gray-800" : "bg-gray-800 hover:bg-gray-700") 
                        : (notification.is_read ? "bg-white hover:bg-gray-50" : "bg-indigo-50/50 hover:bg-indigo-50")
                    }`}
                  >
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 mt-1">
                        {notification.is_read ? (
                          <CheckCheck size={20} className={isDarkMode ? "text-gray-600" : "text-gray-400"} />
                        ) : (
                          <Circle size={20} className="text-indigo-500 fill-indigo-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <div className="flex items-center gap-2">
                            {notification.notification_label && (
                              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${getLabelColor(notification.notification_label)}`}>
                                {notification.notification_label}
                              </span>
                            )}
                            <h3 className={`font-semibold ${isDarkMode ? "text-gray-200" : "text-gray-900"}`}>
                              {notification.header || "Notifikasi Baru"}
                            </h3>
                          </div>
                          <span className={`text-sm whitespace-nowrap ${isDarkMode ? "text-gray-500" : "text-gray-400"}`}>
                            {formatTimeAgo(notification.created_at)}
                          </span>
                        </div>
                        <p className={`text-sm leading-relaxed ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
                          {notification.message}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-6">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className={`p-2 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                  isDarkMode 
                    ? "bg-gray-800 hover:bg-gray-700 text-gray-300" 
                    : "bg-white hover:bg-gray-50 text-gray-600 border shadow-sm"
                }`}
              >
                <ChevronLeft size={20} />
              </button>
              
              <span className={`text-sm font-medium ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
                Halaman {currentPage} dari {totalPages}
              </span>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className={`p-2 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                  isDarkMode 
                    ? "bg-gray-800 hover:bg-gray-700 text-gray-300" 
                    : "bg-white hover:bg-gray-50 text-gray-600 border shadow-sm"
                }`}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </main>
      </div>

      {selectedNotification && (
        <NotificationDetailPopup
          notification={selectedNotification}
          onClose={() => setSelectedNotification(null)}
          onNavigateToTicket={handleNavigateToTicket}
          onNavigateToWarRoom={handleNavigateToWarRoom}
          onNavigateToProblem={handleNavigateToProblem}
        />
      )}
    </div>
  );
}
