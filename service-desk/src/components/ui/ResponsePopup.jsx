import React, { useState, useEffect } from "react";
import { CheckCircle, XCircle, Clipboard } from "lucide-react";

export default function ResponsePopup({
  type = "success",
  title,
  message,
  ticketId,
  estimateTime,
  onClose,
  isDarkMode = false,
}) {
  const isSuccess = type === "success";
  const [isCopied, setIsCopied] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Trigger animation on mount
    const timer = setTimeout(() => setShow(true), 10);
    return () => clearTimeout(timer);
  }, []);

  const handleCopy = () => {
    if (!ticketId) return;
    navigator.clipboard.writeText(ticketId).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const handleClose = () => {
    setShow(false);
    setTimeout(onClose, 300); // Wait for animation to finish
  };

  const iconContainerClass = isSuccess
    ? isDarkMode
      ? "bg-gradient-to-br from-emerald-900 to-emerald-800 text-emerald-300"
      : "bg-gradient-to-br from-emerald-100 to-emerald-200 text-emerald-600"
    : isDarkMode
    ? "bg-gradient-to-br from-red-900 to-red-800 text-red-300"
    : "bg-gradient-to-br from-red-100 to-red-200 text-red-600";

  const buttonClass = isSuccess
    ? isDarkMode
      ? "bg-indigo-400 hover:bg-indigo-500 focus:ring-indigo-400 shadow-indigo-400/30"
      : "bg-indigo-500 hover:bg-indigo-600 focus:ring-indigo-500 shadow-indigo-500/30"
    : isDarkMode
    ? "bg-red-400 hover:bg-red-500 focus:ring-red-400 shadow-red-400/30"
    : "bg-red-500 hover:bg-red-600 focus:ring-red-500 shadow-red-500/30";

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto transition-colors duration-300 ${
        show ? "bg-slate-900/30 backdrop-blur-sm" : "bg-transparent"
      }`}
      onClick={handleClose}
    >
      <div className="flex min-h-screen items-center justify-center px-4 py-8">
        <div
          onClick={(e) => e.stopPropagation()}
          className={`w-full max-w-sm rounded-2xl p-6 text-center shadow-2xl transition-all duration-300 ease-in-out ${
            show ? "opacity-100 scale-100" : "opacity-0 scale-95"
          } relative ${
            isDarkMode
              ? "bg-gray-900 border border-gray-700"
              : "bg-white"
          }`}
        >
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${iconContainerClass}`}
        >
          {isSuccess ? (
            <CheckCircle className="h-8 w-8" />
          ) : (
            <XCircle className="h-8 w-8" />
          )}
        </div>
        <p className={`mt-4 text-xl font-bold ${isDarkMode ? "text-gray-100" : "text-slate-800"}`}>{title}</p>
        <p className={`mt-2 text-sm ${isDarkMode ? "text-gray-300" : "text-slate-600"}`}>{message}</p>

        {isSuccess && ticketId && (
          <div className={`mt-5 text-left border p-4 rounded-xl ${
            isDarkMode
              ? "bg-gray-800/50 border-gray-700"
              : "bg-slate-50/50 border-slate-200"
          }`}>
            <div className="flex justify-between items-center">
              <span className={`text-xs font-medium ${isDarkMode ? "text-gray-400" : "text-slate-500"}`}>
                ID Tiket Anda
              </span>
              <button
                onClick={handleCopy}
                className={`flex items-center gap-1.5 text-xs font-semibold transition-colors px-2 py-1 rounded-md ${
                  isDarkMode
                    ? "text-gray-400 hover:text-indigo-300 hover:bg-indigo-900/30 active:bg-indigo-900/50"
                    : "text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 active:bg-indigo-100"
                }`}
              >
                {isCopied ? (
                  "Tersalin!"
                ) : (
                  <>
                    <Clipboard className="h-3.5 w-3.5" />
                    Salin
                  </>
                )}
              </button>
            </div>
            <p className={`text-xl font-mono font-bold tracking-wider mt-1 ${
              isDarkMode ? "text-gray-100" : "text-slate-800"
            }`}>
              {ticketId}
            </p>
            {estimateTime && (
              <p className={`text-xs mt-2 ${isDarkMode ? "text-gray-400" : "text-slate-500"}`}>
                <span className="font-medium">Estimasi Selesai:</span>{" "}
                {new Date(estimateTime).toLocaleString("id-ID", {
                  dateStyle: "full",
                  timeStyle: "short",
                })}
              </p>
            )}
          </div>
        )}

        <button
          onClick={handleClose}
          className={`mt-5 w-full inline-flex items-center justify-center rounded-xl px-6 py-2.5 text-base font-semibold text-white transition shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 ${buttonClass}`}
        >
          Tutup
        </button>
        </div>
      </div>
    </div>
  );
}
