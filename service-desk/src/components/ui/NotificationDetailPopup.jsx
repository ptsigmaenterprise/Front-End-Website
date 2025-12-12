import React from "react";
import { X, CheckCheck, Circle, ExternalLink } from "lucide-react";
import { formatTimeAgo, getLabelColor, getNotificationType } from "../../utils/notificationHelper.js";
import { useHideFooter } from "../../hooks/useHideFooter.js";

const NotificationDetailPopup = ({ notification, onClose, onNavigateToTicket, onNavigateToWarRoom, onNavigateToProblem }) => {
  useHideFooter(!!notification);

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

export default NotificationDetailPopup;
