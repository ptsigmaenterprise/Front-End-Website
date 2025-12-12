import React from "react";
import { Eye as EyeIcon } from "lucide-react";

const ROLE_DISPLAY_NAMES = {
  pegawai_opd: "Pegawai OPD",
  kasi: "KASI",
  kabid: "KABID",
  teknisi: "Teknisi",
  masyarakat: "Masyarakat",
  admin_opd: "Admin OPD",
  admin_kota: "Admin Kota",
};

const EmployeeTable = ({ employees, onDetailClick, isDarkMode = false }) => {
  const containerClass = isDarkMode
    ? "bg-gray-800 shadow-2xl shadow-black/30"
    : "bg-gray-100 shadow-lg";
  const headerClass = isDarkMode ? "bg-indigo-900" : "bg-indigo-500";
  const bodyClass = isDarkMode ? "bg-gray-900" : "bg-white";
  const rowClass = isDarkMode
    ? "hover:bg-gray-700/50"
    : "hover:bg-gray-50";
  const cellPrimaryTextClass = isDarkMode ? "text-gray-200" : "text-gray-800";
  const cellSecondaryTextClass = isDarkMode ? "text-gray-400" : "text-gray-500";
  const highlightedCellClass = isDarkMode ? "bg-gray-800" : "bg-indigo-50";
  const actionButtonClass = isDarkMode
    ? "text-indigo-400 hover:text-indigo-300"
    : "text-indigo-600 hover:text-indigo-900";

  return (
    <div className={`${containerClass}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className={headerClass}>
            <tr>
              <th className="px-4 py-3 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Nama
              </th>
              <th className="px-4 py-3 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Email
              </th>
              <th className="px-4 py-3 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Departemen
              </th>
              <th className="px-4 py-3 text-sm font-semibold text-white uppercase tracking-wider text-center">
                NIP
              </th>
              <th className="px-4 py-3 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Role
              </th>
              <th className="px-4 py-3 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className={bodyClass}>
            {employees.map((employee) => (
              <tr
                key={employee.user_id}
                className={`transition-colors duration-200 ${rowClass}`}
              >
                <td
                  className={`px-4 py-3 font-medium whitespace-nowrap text-center ${cellPrimaryTextClass}`}
                >
                  {employee.name}
                </td>
                <td
                  className={`px-4 py-3 text-center ${highlightedCellClass} ${cellSecondaryTextClass}`}
                >
                  {employee.email}
                </td>
                <td className={`px-4 py-3 text-center ${cellPrimaryTextClass}`}>
                  {employee.department}
                </td>
                <td
                  className={`px-4 py-3 text-center ${highlightedCellClass} ${cellSecondaryTextClass}`}
                >
                  {employee.nip}
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`px-3 py-1 text-xs font-semibold rounded-full ${
                      isDarkMode
                        ? "bg-indigo-900/30 text-indigo-300"
                        : "bg-indigo-100 text-indigo-700"
                    }`}
                  >
                    {ROLE_DISPLAY_NAMES[employee.role] || employee.role}
                  </span>
                </td>
                <td
                  className={`px-4 py-3 whitespace-nowrap text-center ${highlightedCellClass}`}
                >
                  <button
                    onClick={() => onDetailClick(employee)}
                    className={`${actionButtonClass} focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-md p-1`}
                    title="Lihat Detail Pegawai"
                  >
                    <EyeIcon className="h-5 w-5" />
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

export default EmployeeTable;
