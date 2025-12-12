import React from "react";
import { X } from "lucide-react";
import ScheduleCard from "./ScheduleCard.jsx";
import { useHideFooter } from "../../hooks/useHideFooter.js";

export default function ScheduleModal({
  isOpen,
  onClose,
  selectedDate,
  isDarkMode,
  events,
  loading,
}) {
  useHideFooter(isOpen);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center px-4 py-8"
      onClick={onClose}
    >
      <div
        className={`max-w-3xl w-full rounded-3xl shadow-2xl overflow-hidden ${
          isDarkMode ? "bg-gray-900 text-gray-100" : "bg-white text-gray-900"
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-indigo-500 text-white">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-indigo-100">
              Jadwal
            </p>
            <h3 className="text-2xl font-bold">
              {selectedDate.toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 focus:outline-none"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[65vh] overflow-y-auto px-6 py-6 space-y-4">
          {loading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin h-10 w-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full" />
            </div>
          ) : events.length === 0 ? (
            <div
              className={`rounded-2xl border border-dashed px-4 py-10 text-center ${
                isDarkMode
                  ? "border-gray-700 text-gray-400"
                  : "border-indigo-200 text-gray-500"
              }`}
            >
              Tidak ada jadwal pada tanggal ini.
            </div>
          ) : (
            events.map((event) => (
              <ScheduleCard key={event.id} event={event} isDarkMode={isDarkMode} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
