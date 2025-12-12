import React from "react";

const TicketNote = ({ note, isEditing, onChange, isRejected, isEscalation, isDitinjau, isDarkMode }) => {
  let containerClass, titleClass, textClass, textareaClass, titleText;

  if (isEscalation || isDitinjau) {
    containerClass = isDarkMode ? "bg-orange-900/20 border-orange-700" : "bg-orange-50 border-orange-500";
    titleClass = isDarkMode ? "text-orange-300" : "text-orange-800";
    textClass = isDarkMode ? "text-orange-400" : "text-orange-700";
    textareaClass = isDarkMode ? "bg-gray-800 text-orange-300 border-orange-700 focus:ring-orange-500 placeholder-orange-500/50" : "text-orange-800 border-orange-300 focus:ring-orange-400 placeholder-orange-300";
    titleText = isDitinjau ? "Catatan Eskalasi (Menunggu Persetujuan)" : "Catatan Eskalasi";
  } else if (isRejected) {
    containerClass = isDarkMode ? "bg-red-900/20 border-red-700" : "bg-red-50 border-red-500";
    titleClass = isDarkMode ? "text-red-300" : "text-red-800";
    textClass = isDarkMode ? "text-red-400" : "text-red-700";
    textareaClass = isDarkMode ? "bg-gray-800 text-red-300 border-red-700 focus:ring-red-500 placeholder-red-500/50" : "text-red-800 border-red-300 focus:ring-red-400 placeholder-red-300";
    titleText = "Catatan Tiket";
  } else {
    containerClass = isDarkMode ? "bg-indigo-900/20 border-indigo-700" : "bg-indigo-50 border-indigo-500";
    titleClass = isDarkMode ? "text-indigo-300" : "text-indigo-800";
    textClass = isDarkMode ? "text-indigo-400" : "text-indigo-700";
    textareaClass = isDarkMode ? "bg-gray-800 text-indigo-300 border-indigo-700 focus:ring-indigo-500 placeholder-indigo-500/50" : "text-indigo-700 border-indigo-300 focus:ring-indigo-400 placeholder-indigo-300";
    titleText = "Catatan Tiket";
  }

  return (
    <div className={`${containerClass} border-2 rounded-lg mt-4`}>
      <div className="flex">
        <div className="w-full p-4 text-center">
          <h4 className={`text-sm font-bold mb-2 -mt-2 ${titleClass}`}>
            {titleText}
          </h4>
          {isEditing ? (
            <textarea
              value={note || ""}
              onChange={(e) => onChange(e.target.value)}
              className={`w-full text-xs p-2 border rounded focus:outline-none focus:ring-2 min-h-[60px] ${textareaClass}`}
              placeholder="Masukkan catatan tiket..."
            />
          ) : (
            <p className={`text-xs ${textClass}`}>{note || "-"}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TicketNote;
