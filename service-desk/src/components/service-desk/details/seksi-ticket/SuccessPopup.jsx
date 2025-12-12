import React from "react";
import { CheckCircle } from "lucide-react";

const SuccessPopup = ({ message, onClose, isDarkMode }) => (
  <div
    className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[70] flex items-center justify-center p-4"
    onClick={onClose}
  >
    <div
      className={`rounded-lg shadow-xl w-full max-w-sm text-center ${isDarkMode ? "bg-gray-800" : "bg-white"}`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-6">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="h-10 w-10 text-green-500" />
        </div>
        <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? "text-white" : "text-gray-800"}`}>Berhasil!</h3>
        <p className={`mb-6 ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>{message}</p>
        <button
          onClick={onClose}
          className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium"
        >
          OK
        </button>
      </div>
    </div>
  </div>
);

export default SuccessPopup;
