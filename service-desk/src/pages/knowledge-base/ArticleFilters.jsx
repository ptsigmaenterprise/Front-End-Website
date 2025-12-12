import React from "react";
import { Search } from "lucide-react";
import CustomDropdown from "../../components/ui/CustomDropdown.jsx";

const sortOptions = [
  { value: "terbaru", label: "Terbaru" },
  { value: "terlama", label: "Terlama" },
];

const categoryOptions = [
  { value: "", label: "Semua Kategori" },
  { value: "Aplikasi & Hak Akses", label: "Aplikasi & Hak Akses" },
  { value: "Server, VM & Database", label: "Server, VM & Database" },
  { value: "Jaringan & Internet", label: "Jaringan & Internet" },
  { value: "Perangkat Komputer", label: "Perangkat Komputer" },
  { value: "Printer & Scanner", label: "Printer & Scanner" },
  { value: "Email Dinas", label: "Email Dinas" },
  { value: "Keamanan & Malware", label: "Keamanan & Malware" },
  { value: "Sarana & Fasilitas Kantor", label: "Sarana & Fasilitas Kantor" },
  { value: "Perangkat Teknis & Multimedia", label: "Perangkat Teknis & Multimedia" },
  { value: "Kendaraan Dinas", label: "Kendaraan Dinas" },
];

export default function ArticleFilters({
  searchTerm,
  onSearchTermChange,
  sortFilter,
  onSortChange,
  categoryFilter,
  onCategoryChange,
  searchPlaceholder = "Cari artikel...",
  isDarkMode = false,
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative flex-1 min-w-[250px]">
        <input
          type="text"
          value={searchTerm}
          onChange={onSearchTermChange}
          placeholder={searchPlaceholder}
          className={`w-full py-2 pl-10 pr-4 text-sm rounded-full border-2 focus:outline-none focus:ring-2 ${
            isDarkMode
              ? "bg-gray-900 text-white placeholder-gray-400 border-indigo-500 focus:ring-indigo-500"
              : "bg-white text-gray-700 placeholder-gray-500 border-indigo-500 focus:ring-indigo-500"
          }`}
        />
        <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <Search
            className={`h-5 w-5 ${
              isDarkMode ? "text-indigo-300" : "text-indigo-500"
            }`}
          />
        </span>
      </div>
      <div className="flex-shrink-0 min-w-fit">
        <CustomDropdown
          label="Kategori"
          value={categoryFilter}
          options={categoryOptions}
          onChange={onCategoryChange}
          isDarkMode={isDarkMode}
        />
      </div>
      <div className="flex-shrink-0 min-w-fit">
        <CustomDropdown
          label="Urutkan"
          value={sortFilter}
          options={sortOptions}
          onChange={onSortChange}
          isDarkMode={isDarkMode}
        />
      </div>
    </div>
  );
}
