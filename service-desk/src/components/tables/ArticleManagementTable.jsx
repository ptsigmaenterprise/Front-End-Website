import React from "react";
import { Eye, Trash2 } from "lucide-react";
import { getStatusClass } from "../../utils/statusColors.js";

const formatDate = (value) =>
  new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export default function ArticleManagementTable({
  articles,
  onView = () => {},
  onDelete = () => {},
  isDarkMode = false,
}) {
  return (
    <div className={`rounded-2xl shadow-lg ${isDarkMode ? "bg-gray-900" : "bg-gray-100"}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className={isDarkMode ? "bg-indigo-800" : "bg-indigo-500"}>
            <tr>
              <th className="px-4 py-2 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Judul Artikel
              </th>
              <th className="px-4 py-2 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Kategori
              </th>
              <th className="px-4 py-2 text-sm font-semibold text-white uppercase tracking-wider text-center">
                Pembuat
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
            {articles.map((article) => (
              <tr
                key={article.id}
                className={`transition-colors duration-200 ${isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-50"}`}
              >
                <td className={`px-4 py-2 font-semibold whitespace-nowrap text-left ${isDarkMode ? "text-gray-200" : "text-gray-800"}`}>
                  {article.title}
                </td>
                <td className={`px-4 py-2 text-center ${isDarkMode ? "bg-indigo-900/50 text-gray-300" : "bg-indigo-100 text-gray-600"}`}>
                  {article.category}
                </td>
                <td className={`px-4 py-2 text-center ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>
                  {article.author}
                </td>
                <td className={`px-4 py-2 text-center ${isDarkMode ? "bg-indigo-900/50" : "bg-indigo-100"}`}>
                  <span className={getStatusClass(article.status, "solid")}>
                    {article.status}
                  </span>
                </td>
                <td className={`px-4 py-2 text-center ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                  {formatDate(article.createdAt)}
                </td>
                <td className={`px-4 py-2 whitespace-nowrap text-center ${isDarkMode ? "bg-indigo-900/50" : "bg-indigo-100"}`}>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      className={`focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-md p-1 inline-flex items-center justify-center ${isDarkMode ? "text-indigo-400 hover:text-indigo-300" : "text-indigo-600 hover:text-indigo-900"}`}
                      onClick={() => onView(article)}
                      title="Lihat Detail Artikel"
                    >
                      <Eye className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      className={`focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 rounded-md p-1 inline-flex items-center justify-center ${isDarkMode ? "text-red-400 hover:text-red-300" : "text-red-600 hover:text-red-800"}`}
                      onClick={() => onDelete(article)}
                      title="Hapus Artikel"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
