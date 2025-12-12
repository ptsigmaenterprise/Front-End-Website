import { getStatusClass } from "../../utils/statusColors";
import React from "react";
import { User, Calendar, Tag, AlertCircle, HelpCircle } from "lucide-react";

const TicketCard = ({ ticket, onDetailClick, isDarkMode = false }) => {
  const getTypeIcon = (type) => {
    switch (type) {
      case "Insiden":
        return <AlertCircle className="w-4 h-4 mr-2 text-red-500" />;
      case "Permintaan":
        return <HelpCircle className="w-4 h-4 mr-2 text-blue-500" />;
      default:
        return null;
    }
  };

  const statusClass = getStatusClass(
    ticket.status,
    isDarkMode ? "dark" : "light"
  );
  const descriptionClass = isDarkMode ? "text-gray-300" : "text-gray-600";
  const metaTextClass = isDarkMode ? "text-gray-400" : "text-gray-500";
  const buttonClass = isDarkMode
    ? "text-indigo-300 border-indigo-300 hover:bg-indigo-500 hover:text-white"
    : "text-indigo-600 border-indigo-600 hover:bg-indigo-600 hover:text-white";

  return (
    <div
      className={`rounded-xl border-2 border-indigo-500 shadow-lg overflow-hidden transform transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 ${
        isDarkMode ? "bg-gray-900 text-gray-100" : "bg-white text-gray-900"
      }`}
    >
      <div className={`${isDarkMode ? "bg-indigo-600" : "bg-indigo-500"} p-4`}>
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-bold text-white pr-4">{ticket.title}</h3>
          <span className={`px-3 py-1 text-sm font-semibold rounded-full ${statusClass}`}>
            {ticket.displayStatus}
          </span>
        </div>
      </div>
      <div className="p-4">
        <p className={`${descriptionClass} text-sm mb-4 h-10 overflow-hidden`}>
          {ticket.description}
        </p>
        <div
          className={`flex flex-wrap items-center text-sm mb-4 gap-x-4 gap-y-2 ${metaTextClass}`}
        >
          {ticket.displayType && (
            <div className="flex items-center font-medium">
              {getTypeIcon(ticket.displayType)}
              <span>{ticket.displayType}</span>
            </div>
          )}
          <div className="flex items-center">
            <User className="w-4 h-4 mr-2" />
            <span>{ticket.name}</span>
          </div>
          <div className="flex items-center">
            <Calendar className="w-4 h-4 mr-2" />
            <span>{ticket.date}</span>
          </div>
          <div className="flex items-center">
            <Tag className="w-4 h-4 mr-2" />
            <span>{ticket.ticketId}</span>
          </div>
        </div>
        <div className="flex justify-end">
          <button
            onClick={() => onDetailClick(ticket)}
            className={`font-semibold text-sm border px-4 py-1 rounded-full transition-colors duration-300 ${buttonClass}`}
          >
            Lihat Detail
          </button>
        </div>
      </div>
    </div>
  );
};

export default TicketCard;
