import React from "react";

const TicketNote = ({ note, status, isDarkMode = false }) => {
  if (!note) return null;

  const isEscalation = status?.toUpperCase() === "ESKALASI";
  const isReopenStatus = status?.toUpperCase() === "BUKA KEMBALI";
  
  const bgColor = isDarkMode 
    ? (isEscalation ? "bg-orange-900/20" : isReopenStatus ? "bg-blue-900/20" : "bg-indigo-900/20")
    : (isEscalation ? "bg-orange-50" : isReopenStatus ? "bg-blue-50" : "bg-indigo-50");
  const borderColor = isEscalation ? "border-orange-500" : isReopenStatus ? "border-blue-500" : "border-indigo-500";
  const titleColor = isDarkMode
    ? (isEscalation ? "text-orange-300" : isReopenStatus ? "text-blue-300" : "text-indigo-300")
    : (isEscalation ? "text-orange-800" : isReopenStatus ? "text-blue-800" : "text-indigo-800");
  const textColor = isDarkMode
    ? (isEscalation ? "text-orange-400" : isReopenStatus ? "text-blue-400" : "text-indigo-400")
    : (isEscalation ? "text-orange-700" : isReopenStatus ? "text-blue-700" : "text-indigo-700");

  const getTitleText = () => {
    if (isEscalation) return "Catatan Eskalasi";
    if (isReopenStatus) return "Alasan Buka Kembali";
    return "Catatan Tiket";
  };

  return (
    <div className={`${bgColor} border-2 ${borderColor} rounded-lg mt-4`}>
      <div className="flex flex-col">
        <div className={`w-full p-4 text-center`}>
          <h4 className={`text-sm font-bold ${titleColor} mb-2`}>
            {getTitleText()}
          </h4>
          <p className={`text-xs ${textColor}`}>{note}</p>
        </div>
      </div>
    </div>
  );
};

export default TicketNote;
