import React from "react";
import { X } from "lucide-react";

const AttachmentPopup = ({ attachmentUrl, onClose, isDarkMode = false, title = "Bukti Laporan" }) => (
  <div
    className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
    onClick={onClose}
  >
    <div
      className={`rounded-lg shadow-xl w-full max-w-2xl ${isDarkMode ? "bg-gray-800" : "bg-white"}`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className={`px-6 py-4 rounded-t-lg flex justify-between items-center ${isDarkMode ? "bg-indigo-800 text-white" : "bg-indigo-500 text-white"}`}>
        <h3 className="text-xl font-bold">{title}</h3>
        <button onClick={onClose} className={isDarkMode ? "text-indigo-300 hover:text-white" : "text-indigo-200 hover:text-white"}>
          <X size={24} />
        </button>
      </div>
      <div className={`p-4 rounded-b-lg ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
        <img
          src={attachmentUrl}
          alt={title}
          className="w-full h-auto object-contain max-h-[70vh]"
        />
      </div>
    </div>
  </div>
);

export default AttachmentPopup;
