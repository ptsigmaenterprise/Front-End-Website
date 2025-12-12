import { useNavigate } from "react-router-dom";
import { getTicketListUrlByRole, getLayoutByRole, getNotificationType } from "../utils/notificationHelper.js";
import { markAsRead } from "../services/notificationService.js";

export const useNotificationNavigation = (userRole) => {
  const navigate = useNavigate();

  const handleNavigateToTicket = (ticketCode) => {
    const ticketListUrl = getTicketListUrlByRole(userRole);
    if (ticketListUrl && ticketCode) {
      navigate(`${ticketListUrl}?ticket=${ticketCode}`);
    } else {
      // Fallback for OPD users
      if (userRole && (userRole.includes("opd") || userRole.includes("pegawai"))) {
        const fallbackUrl = `/opd/tiket-saya?ticket=${ticketCode}`;
        navigate(fallbackUrl);
      }
    }
  };

  const handleNavigateToWarRoom = (warRoomId, notification = null) => {
    const id = notification?.war_room_id || warRoomId;
    if (id) {
      navigate(`/war-room/${id}`);
    }
  };

  const handleNavigateToProblem = (problemId) => {
    if (problemId) {
      navigate(`/problem-management/${problemId}`);
    }
  };

  const handleNotificationClick = async (notification, setNotifications, setUnreadCount, setSelectedNotification) => {
    // Mark as read first
    if (!notification.is_read) {
      try {
        await markAsRead(notification.notification_id);
        if (setNotifications) {
          setNotifications((prev) =>
            prev.map((n) =>
              n.notification_id === notification.notification_id
                ? { ...n, is_read: true }
                : n
            )
          );
        }
        if (setUnreadCount) {
          setUnreadCount((prev) => Math.max(0, prev - 1));
        }
      } catch (error) {
        console.error("Error marking as read:", error);
      }
    }

    // Navigate based on notification type
    const notifType = getNotificationType(notification);
    const label = notification.notification_label?.toUpperCase() || "";
    
    if (label === "PROBLEM") {
      // Problem Management notification
      if (notification.reference_id) {
        navigate(`/problem-management/${notification.reference_id}`);
      } else {
        setSelectedNotification(notification);
      }
    } else if (label === "ARTIKEL" || label === "ARTICLE") {
      const layout = getLayoutByRole(userRole);
      if (notification.reference_id) {
        navigate(`/kelola-artikel?articleId=${notification.reference_id}&layout=${layout}`);
      } else {
        setSelectedNotification(notification);
      }
    } else if (notifType === "war_room") {
      const warRoomId = notification.war_room_id || notification.reference_id;
      if (warRoomId) {
        handleNavigateToWarRoom(warRoomId, notification);
      } else {
        setSelectedNotification(notification);
      }
    } else if (notifType === "ticket") {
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

  return {
    handleNavigateToTicket,
    handleNavigateToWarRoom,
    handleNavigateToProblem,
    handleNotificationClick,
  };
};
