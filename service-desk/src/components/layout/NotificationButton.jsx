import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, X, Check, CheckCheck, Circle, ExternalLink, ArrowRight } from "lucide-react";
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  subscribeToNotifications,
} from "../../services/notificationService.js";
import {
  formatTimeAgo,
  getLabelColor,
  getNotificationType,
  getTicketListUrlByRole,
  getLayoutByRole,
} from "../../utils/notificationHelper.js";

const NotificationDetailPopup = ({ notification, onClose, onNavigateToTicket, onNavigateToWarRoom, onNavigateToProblem }) => {
  if (!notification) return null;

  const notificationType = getNotificationType(notification);
  const hasReference = !!notification.reference_id;
  const isWarRoomNotif = notificationType === "war_room";
  const isProblemNotif = notification.notification_label?.toUpperCase() === "PROBLEM";

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-indigo-500 px-6 py-4 flex justify-between items-center">
          <h3 className="text-xl font-bold text-white">Detail Notifikasi</h3>
          <button
            onClick={onClose}
            className="text-indigo-200 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            {notification.notification_label && (
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-full ${getLabelColor(
                  notification.notification_label
                )}`}
              >
                {notification.notification_label}
              </span>
            )}
            <span className="text-sm text-gray-500">
              {formatTimeAgo(notification.created_at)}
            </span>
          </div>
          
          {notification.header && (
            <h4 className="text-lg font-semibold text-gray-800">
              {notification.header}
            </h4>
          )}
          
          <p className="text-gray-600 leading-relaxed">
            {notification.message || "Tidak ada pesan"}
          </p>

          {(hasReference || notification.war_room_id) && (
            <div className="pt-2">
              {isProblemNotif && notification.reference_id && (
                <>
                  <span className="text-xs text-gray-500">ID Problem: </span>
                  <span className="text-sm font-semibold text-purple-600">
                    {notification.reference_id}
                  </span>
                </>
              )}
              {isWarRoomNotif && (notification.war_room_id || notification.reference_id) && (
                <>
                  <span className="text-xs text-gray-500">ID War Room: </span>
                  <span className="text-sm font-semibold text-indigo-600">
                    {notification.war_room_id || notification.reference_id}
                  </span>
                </>
              )}
              {!isWarRoomNotif && !isProblemNotif && notification.reference_id && (
                <>
                  <span className="text-xs text-gray-500">Kode Tiket: </span>
                  <span className="text-sm font-semibold text-indigo-600">
                    {notification.reference_id}
                  </span>
                </>
              )}
            </div>
          )}
          
          <div className="pt-4 border-t border-gray-200">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              {notification.is_read ? (
                <>
                  <CheckCheck size={16} className="text-green-500" />
                  <span>Sudah dibaca</span>
                </>
              ) : (
                <>
                  <Circle size={16} className="text-indigo-500 fill-indigo-500" />
                  <span>Belum dibaca</span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="px-6 py-4 bg-gray-50 flex justify-end gap-3">
          {isProblemNotif && notification.reference_id && (
            <button
              onClick={() => onNavigateToProblem?.(notification.reference_id)}
              className="px-4 py-2 bg-purple-500 text-white rounded-full font-medium hover:bg-purple-600 transition-colors flex items-center gap-2"
            >
              <ExternalLink size={16} />
              Lihat Problem
            </button>
          )}
          {isWarRoomNotif && (notification.war_room_id || notification.reference_id) && (
            <button
              onClick={() => onNavigateToWarRoom?.(notification.war_room_id || notification.reference_id, notification)}
              className="px-4 py-2 bg-green-500 text-white rounded-full font-medium hover:bg-green-600 transition-colors flex items-center gap-2"
            >
              <ExternalLink size={16} />
              Lihat War Room
            </button>
          )}
          {!isWarRoomNotif && !isProblemNotif && notification.reference_id && (
            <button
              onClick={() => onNavigateToTicket?.(notification.reference_id)}
              className="px-4 py-2 bg-green-500 text-white rounded-full font-medium hover:bg-green-600 transition-colors flex items-center gap-2"
            >
              <ExternalLink size={16} />
              Lihat Tiket
            </button>
          )}
          <button
            onClick={onClose}
            className="px-4 py-2 bg-indigo-500 text-white rounded-full font-medium hover:bg-indigo-600 transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

const getUserId = () => {
  const userId = localStorage.getItem("user_id");
  if (userId) return userId;

  // Fallback: try to get from user_profile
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

export default function NotificationButton({ variant = "light" }) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const dropdownRef = useRef(null);

  const userId = getUserId();
  const userRole = localStorage.getItem("user_role");

  const isDarkMode = variant === "dark";
  const iconButtonClass = isDarkMode
    ? "text-gray-200 hover:text-indigo-300"
    : "text-gray-600 hover:text-indigo-500";

  const handleNavigateToTicket = (ticketCode) => {
    const ticketListUrl = getTicketListUrlByRole(userRole);
    if (ticketListUrl && ticketCode) {
      setSelectedNotification(null);
      setIsOpen(false);
      navigate(`${ticketListUrl}?ticket=${ticketCode}`);
    } else {
      // Fallback for OPD users
      if (userRole && (userRole.includes("opd") || userRole.includes("pegawai"))) {
        const fallbackUrl = `/opd/tiket-saya?ticket=${ticketCode}`;
        setSelectedNotification(null);
        setIsOpen(false);
        navigate(fallbackUrl);
      }
    }
  };

  const handleNavigateToWarRoom = (warRoomId, notification = null) => {
    // Use war_room_id from notification if available
    const id = notification?.war_room_id || warRoomId;
    if (id) {
      setSelectedNotification(null);
      setIsOpen(false);
      navigate(`/war-room/${id}`);
    }
  };

  const handleNavigateToProblem = (problemId) => {
    if (problemId) {
      setSelectedNotification(null);
      setIsOpen(false);
      navigate(`/problem-management/${problemId}`);
    }
  };

  useEffect(() => {
    if (!userId) {
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const [notifs, count] = await Promise.all([
          getNotifications(userId, 5),
          getUnreadCount(userId),
        ]);
        setNotifications(notifs || []);
        setUnreadCount(count);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    const subscription = subscribeToNotifications(userId, (newNotification) => {
      setNotifications((prev) => [newNotification, ...prev.slice(0, 4)]);
      setUnreadCount((prev) => prev + 1);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [userId]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleNotificationClick = async (notification) => {
    // Mark as read first
    if (!notification.is_read) {
      try {
        await markAsRead(notification.notification_id);
        setNotifications((prev) =>
          prev.map((n) =>
            n.notification_id === notification.notification_id
              ? { ...n, is_read: true }
              : n
          )
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (error) {
        console.error("Error marking as read:", error);
      }
    }

    // Navigate based on notification type
    const notifType = getNotificationType(notification);
    const label = notification.notification_label?.toUpperCase() || "";
    
    if (label === "PROBLEM") {
      // Problem Management notification - navigate to detail page
      if (notification.reference_id) {
        setSelectedNotification(null);
        setIsOpen(false);
        navigate(`/problem-management/${notification.reference_id}`);
      } else {
        setSelectedNotification(notification);
      }
    } else if (label === "ARTIKEL" || label === "ARTICLE") {
      const layout = getLayoutByRole(userRole);
      if (notification.reference_id) {
        setSelectedNotification(null);
        setIsOpen(false);
        navigate(`/kelola-artikel?articleId=${notification.reference_id}&layout=${layout}`);
      } else {
        setSelectedNotification(notification);
      }
    } else if (notifType === "war_room") {
      // War room notification - navigate to detail with war_room_id
      const warRoomId = notification.war_room_id || notification.reference_id;
      if (warRoomId) {
        handleNavigateToWarRoom(warRoomId, notification);
      } else {
        setSelectedNotification(notification);
      }
    } else if (notifType === "ticket") {
      // Ticket notification - navigate to list with ticket code
      if (notification.reference_id) {
        handleNavigateToTicket(notification.reference_id);
      } else {
        setSelectedNotification(notification);
      }
    } else {
      // Show popup for unknown types
      setSelectedNotification(notification);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!userId || unreadCount === 0) return;
    
    try {
      await markAllAsRead(userId);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const handleClosePopup = () => {
    setSelectedNotification(null);
  };

  return (
    <div className="relative flex items-center" ref={dropdownRef}>
      <button
        onClick={handleToggle}
        className={`relative ${iconButtonClass} transition-colors flex items-center justify-center`}
        aria-label="Notifikasi"
      >
        <Bell className="h-6 w-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setIsOpen(false)}
          />
          <div
            className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-sm z-50 md:absolute md:top-full md:left-auto md:right-0 md:translate-x-0 md:translate-y-0 md:mt-3 md:w-80 rounded-xl shadow-2xl border overflow-hidden ${
              isDarkMode
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }`}
          >
            <div
              className={`px-4 py-3 flex justify-between items-center border-b ${
                isDarkMode
                  ? "bg-gray-700 border-gray-600"
                  : "bg-indigo-500 border-indigo-400"
              }`}
            >
            <h3
              className={`font-semibold ${
                isDarkMode ? "text-white" : "text-white"
              }`}
            >
              Notifikasi
            </h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className={`text-xs flex items-center gap-1 ${
                  isDarkMode
                    ? "text-indigo-300 hover:text-indigo-200"
                    : "text-indigo-100 hover:text-white"
                }`}
              >
                <CheckCheck size={14} />
                Tandai semua dibaca
              </button>
            )}
          </div>

          <div
            className={`max-h-80 overflow-y-auto ${
              isDarkMode ? "bg-gray-800" : "bg-white"
            }`}
          >
            {loading ? (
              <div className="p-4 text-center">
                <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-500"></div>
                <p
                  className={`mt-2 text-sm ${
                    isDarkMode ? "text-gray-400" : "text-gray-500"
                  }`}
                >
                  Memuat...
                </p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-6 text-center">
                <Bell
                  className={`mx-auto h-10 w-10 ${
                    isDarkMode ? "text-gray-600" : "text-gray-300"
                  }`}
                />
                <p
                  className={`mt-2 text-sm ${
                    isDarkMode ? "text-gray-400" : "text-gray-500"
                  }`}
                >
                  Tidak ada notifikasi
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification.notification_id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`w-full text-left px-4 py-3 border-b transition-colors ${
                    isDarkMode
                      ? `border-gray-700 ${
                          notification.is_read
                            ? "bg-gray-800 hover:bg-gray-750"
                            : "bg-gray-700 hover:bg-gray-650"
                        }`
                      : `border-gray-100 ${
                          notification.is_read
                            ? "bg-white hover:bg-gray-50"
                            : "bg-indigo-50 hover:bg-indigo-100"
                        }`
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {notification.is_read ? (
                        <CheckCheck
                          size={16}
                          className={
                            isDarkMode ? "text-gray-500" : "text-gray-400"
                          }
                        />
                      ) : (
                        <Circle
                          size={16}
                          className="text-indigo-500 fill-indigo-500"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        {notification.notification_label && (
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${getLabelColor(
                              notification.notification_label
                            )}`}
                          >
                            {notification.notification_label}
                          </span>
                        )}
                        <span
                          className={`text-xs flex-shrink-0 ${
                            isDarkMode ? "text-gray-500" : "text-gray-400"
                          }`}
                        >
                          {formatTimeAgo(notification.created_at)}
                        </span>
                      </div>
                      {notification.header && (
                        <p
                          className={`font-medium text-sm mt-1 truncate ${
                            isDarkMode ? "text-white" : "text-gray-800"
                          }`}
                        >
                          {notification.header}
                        </p>
                      )}
                      <p
                        className={`text-sm mt-0.5 line-clamp-2 ${
                          isDarkMode ? "text-gray-400" : "text-gray-600"
                        }`}
                      >
                        {notification.message || "Tidak ada pesan"}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
          
          <div className={`p-2 border-t ${isDarkMode ? "bg-gray-700 border-gray-600" : "bg-gray-50 border-gray-100"}`}>
            <button
              onClick={() => {
                setIsOpen(false);
                navigate("/notifications");
              }}
              className={`w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                isDarkMode 
                  ? "text-indigo-300 hover:bg-gray-600 hover:text-indigo-200" 
                  : "text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700"
              }`}
            >
              Lihat semua notifikasi
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
        </>
      )}

      {selectedNotification && (
        <NotificationDetailPopup
          notification={selectedNotification}
          onClose={handleClosePopup}
          onNavigateToTicket={handleNavigateToTicket}
          onNavigateToWarRoom={handleNavigateToWarRoom}
          onNavigateToProblem={handleNavigateToProblem}
        />
      )}
    </div>
  );
}
