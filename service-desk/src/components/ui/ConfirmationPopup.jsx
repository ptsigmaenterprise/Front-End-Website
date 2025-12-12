import React, { useState, useEffect } from "react";
import { AlertCircle } from "lucide-react";

export default function ConfirmationPopup({
  title = "Konfirmasi",
  message,
  onConfirm,
  onCancel,
  isDarkMode = false,
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 10);
    return () => clearTimeout(timer);
  }, []);

  const handleConfirm = () => {
    setShow(false);
    setTimeout(onConfirm, 300);
  };

  const handleCancel = () => {
    setShow(false);
    setTimeout(onCancel, 300);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-colors duration-300 ${
        show ? "bg-slate-900/30 backdrop-blur-sm" : "bg-transparent"
      }`}
      onClick={handleCancel}
    >
      <div className="px-4 py-8">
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
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
              isDarkMode
                ? "bg-gradient-to-br from-yellow-900 to-yellow-800 text-yellow-300"
                : "bg-gradient-to-br from-yellow-100 to-yellow-200 text-yellow-600"
            }`}
          >
            <AlertCircle className="h-8 w-8" />
          </div>
          
          <p className={`mt-4 text-xl font-bold ${isDarkMode ? "text-gray-100" : "text-slate-800"}`}>
            {title}
          </p>
          
          <p className={`mt-2 text-sm ${isDarkMode ? "text-gray-300" : "text-slate-600"}`}>
            {message}
          </p>

          <div className="mt-6 flex gap-3 justify-center">
            <button
              onClick={handleCancel}
              className={`flex-1 inline-flex items-center justify-center rounded-xl px-6 py-2.5 text-base font-semibold transition shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                isDarkMode
                  ? "bg-gray-700 text-gray-200 hover:bg-gray-600 focus:ring-gray-500"
                  : "bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-400"
              }`}
            >
              Batal
            </button>
            <button
              onClick={handleConfirm}
              className={`flex-1 inline-flex items-center justify-center rounded-xl px-6 py-2.5 text-base font-semibold text-white transition shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                isDarkMode
                  ? "bg-indigo-400 hover:bg-indigo-500 focus:ring-indigo-400"
                  : "bg-indigo-500 hover:bg-indigo-600 focus:ring-indigo-500"
              }`}
            >
              Ya, Submit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
