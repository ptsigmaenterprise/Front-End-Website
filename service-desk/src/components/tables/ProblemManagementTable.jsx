import React from "react";
import { Eye } from "lucide-react";
import { getStatusClass } from "../../utils/statusColors.js";

const formatDate = (value) =>
  new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function ProblemManagementTable({ problems, onView = () => {}, isDarkMode = false }) {
  return (
    <div className={`rounded-2xl shadow-lg ${isDarkMode ? "bg-gray-900" : "bg-gray-100"}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className={isDarkMode ? "bg-indigo-800" : "bg-indigo-500"}>
            <tr>
              <th className="px-4 py-2 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Kode Problem
              </th>
              <th className="px-4 py-2 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Judul Problem
              </th>
              <th className="px-4 py-2 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Status
              </th>
              <th className="px-4 py-2 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Dibuat
              </th>
              <th className="px-4 py-2 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className={isDarkMode ? "bg-gray-800" : "bg-white"}>
            {problems.map((problem) => (
              <tr
                key={problem.id_problem}
                className={`transition-colors duration-200 ${isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-50"}`}
              >
                <td className={`px-4 py-2 font-semibold whitespace-nowrap text-left ${isDarkMode ? "text-gray-200" : "text-gray-800"}`}>
                  {problem.problem_code}
                </td>
                <td className={`px-4 py-2 ${isDarkMode ? "bg-indigo-900/50 text-gray-300" : "bg-indigo-100 text-gray-600"}`}>
                  {problem.problem_title}
                </td>
                <td className="px-4 py-2 text-center">
                  <span className={getStatusClass(problem.status, "solid")}>
                    {problem.status}
                  </span>
                </td>
                <td className={`px-4 py-2 text-center ${isDarkMode ? "bg-indigo-900/50 text-gray-400" : "bg-indigo-100 text-gray-500"}`}>
                  {formatDate(problem.created_at)}
                </td>
                <td className="px-4 py-2 whitespace-nowrap text-center">
                  <button
                    type="button"
                    className={`focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-md p-1 inline-flex items-center justify-center ${isDarkMode ? "text-indigo-400 hover:text-indigo-300" : "text-indigo-600 hover:text-indigo-900"}`}
                    onClick={() => onView(problem)}
                    title="Lihat Detail Problem"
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
}
