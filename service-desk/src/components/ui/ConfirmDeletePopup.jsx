import React, { useState, useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

export default function ConfirmDeletePopup({
  title = "Konfirmasi Hapus",
  message,
  onConfirm,
  onCancel,
  isDarkMode = false,
  loading = false,
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 10);
    return () => clearTimeout(timer);
  }, []);

  const handleCancel = () => {
    setShow(false);
    setTimeout(onCancel, 300);
  };

  const handleConfirm = () => {
    onConfirm();
  };

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto transition-colors duration-300 ${
        show ? "bg-slate-900/30 backdrop-blur-sm" : "bg-transparent"
      }`}
      onClick={handleCancel}
    >
      <div className="flex min-h-screen items-center justify-center px-4 py-8">
        <div
          onClick={(e) => e.stopPropagation()}
          className={`w-full max-w-md rounded-2xl p-6 text-center shadow-2xl transition-all duration-300 ease-in-out ${
            show ? "opacity-100 scale-100" : "opacity-0 scale-95"
          } relative ${
            isDarkMode
              ? "bg-gray-900 border border-gray-700"
              : "bg-white"
          }`}
        >
          <button
            onClick={handleCancel}
            disabled={loading}
            className={`absolute top-4 right-4 p-1 rounded-lg transition-colors ${
              loading ? "opacity-50 cursor-not-allowed" : ""
            } ${
              isDarkMode
                ? "text-gray-400 hover:text-gray-200 hover:bg-gray-800"
                : "text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            }`}
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
              isDarkMode
                ? "bg-gradient-to-br from-red-900 to-red-800 text-red-300"
                : "bg-gradient-to-br from-red-100 to-red-200 text-red-600"
            }`}
          >
            <AlertTriangle className="h-8 w-8" />
          </div>

          <p
            className={`mt-4 text-xl font-bold ${
              isDarkMode ? "text-gray-100" : "text-slate-800"
            }`}
          >
            {title}
          </p>
          <p
            className={`mt-2 text-sm ${
              isDarkMode ? "text-gray-300" : "text-slate-600"
            }`}
          >
            {message}
          </p>

          <div className="mt-6 flex gap-3">
            <button
              onClick={handleCancel}
              disabled={loading}
              className={`flex-1 inline-flex items-center justify-center rounded-xl px-6 py-2.5 text-base font-semibold transition shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              } ${
                isDarkMode
                  ? "bg-gray-700 text-gray-200 hover:bg-gray-600 focus:ring-gray-600"
                  : "bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-400"
              }`}
            >
              Batal
            </button>
            <button
              onClick={handleConfirm}
              disabled={loading}
              className={`flex-1 inline-flex items-center justify-center rounded-xl px-6 py-2.5 text-base font-semibold text-white transition shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              } ${
                isDarkMode
                  ? "bg-red-600 hover:bg-red-700 focus:ring-red-600 shadow-red-600/30"
                  : "bg-red-500 hover:bg-red-600 focus:ring-red-500 shadow-red-500/30"
              }`}
            >
              {loading ? "Menghapus..." : "Hapus"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
