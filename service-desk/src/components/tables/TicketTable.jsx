import React from "react";
import { Eye } from "lucide-react";
import { getStatusClass } from "../../utils/statusColors.js";

const TicketTable = ({ tickets, onDetailClick, isDarkMode = false }) => {
  const containerClass = isDarkMode
    ? "bg-gray-900 shadow-lg"
    : "bg-gray-100 shadow-lg";
  const headerClass = isDarkMode ? "bg-indigo-800" : "bg-indigo-500";
  const bodyClass = isDarkMode ? "bg-gray-800" : "bg-white";
  const rowClass = isDarkMode
    ? "hover:bg-gray-700"
    : "hover:bg-gray-50";
  const cellPrimaryTextClass = isDarkMode ? "text-gray-200" : "text-gray-800";
  const cellSecondaryTextClass = isDarkMode ? "text-gray-400" : "text-gray-500";
  const highlightedCellClass = isDarkMode ? "bg-indigo-900/50" : "bg-indigo-50";
  const actionButtonClass = isDarkMode
    ? "text-indigo-400 hover:text-indigo-300"
    : "text-indigo-600 hover:text-indigo-900";

  return (
    <div className={`rounded-2xl ${containerClass}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className={headerClass}>
            <tr>
              <th className="px-4 py-3 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Kode Tiket
              </th>
              <th className="px-4 py-3 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Judul
              </th>
              <th className="px-4 py-3 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Nama
              </th>
              <th className="px-4 py-3 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Tanggal
              </th>
              <th className="px-4 py-3 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Status
              </th>
              <th className="px-4 py-3 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className={bodyClass}>
            {tickets.map((ticket, index) => (
              <tr
                key={ticket.ticketId}
                className={`transition-colors duration-200 ${rowClass}`}
              >
                <td
                  className={`px-4 py-3 font-medium whitespace-nowrap text-center ${cellPrimaryTextClass}`}
                >
                  {ticket.ticketId}
                </td>
                <td
                  className={`px-4 py-3 text-center ${highlightedCellClass} ${cellSecondaryTextClass}`}
                >
                  {ticket.title}
                </td>
                <td className={`px-4 py-3 text-center ${cellPrimaryTextClass}`}>
                  {ticket.name}
                </td>
                <td
                  className={`px-4 py-3 text-center ${highlightedCellClass} ${cellSecondaryTextClass}`}
                >
                  {ticket.date}
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={getStatusClass(ticket.displayStatus, isDarkMode ? "dark" : "light")}
                  >
                    {ticket.displayStatus}
                  </span>
                </td>
                <td
                  className={`px-4 py-3 whitespace-nowrap text-center ${highlightedCellClass}`}
                >
                  <button
                    onClick={() => onDetailClick(ticket)}
                    className={`${actionButtonClass} focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-md p-1`}
                    title="Lihat Detail Tiket"
                  >
                    <Eye className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TicketTable;
