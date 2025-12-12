import React from "react";
import { Search } from "lucide-react";
import CustomDropdown from "../ui/CustomDropdown.jsx";

const statusOptions = [
  { value: "", label: "Semua" },
  { value: "Publish", label: "Publish" },
  { value: "Ditinjau", label: "Ditinjau" },
  { value: "Revision", label: "Revision" },
];

export default function ArticleManagementFilters({
  searchTerm,
  onSearchTermChange,
  statusFilter,
  onStatusChange,
  categoryFilter,
  onCategoryChange,
  categoryOptions = [],
  searchPlaceholder = "Cari berdasarkan judul atau pembuat...",
  isDarkMode = false,
}) {
  return (
    <div className="flex flex-wrap gap-4 justify-center">
      <div className="relative w-[350px]">
        <input
          type="text"
          value={searchTerm}
          onChange={onSearchTermChange}
          placeholder={searchPlaceholder}
          className={`w-full py-2 pl-10 pr-4 text-sm rounded-full border-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
            isDarkMode
              ? "bg-gray-900 text-white placeholder-gray-400 border-indigo-500"
              : "bg-white text-gray-700 placeholder-gray-500 border-indigo-500"
          }`}
        />
        <span className="absolute left-3 top-1/2 -translate-y-1/2">
          <Search className={`h-5 w-5 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`} />
        </span>
      </div>
      <div className="w-auto">
        <CustomDropdown
          label="Status"
          value={statusFilter}
          options={statusOptions}
          onChange={onStatusChange}
          isDarkMode={isDarkMode}
        />
      </div>
      <div className="w-auto">
        <CustomDropdown
          label="Kategori"
          value={categoryFilter}
          options={categoryOptions}
          onChange={onCategoryChange}
          isDarkMode={isDarkMode}
        />
      </div>
    </div>
  );
}
