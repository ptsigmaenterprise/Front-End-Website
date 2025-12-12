import React from "react";
import { Search } from "lucide-react";
import CustomDropdown from "../ui/CustomDropdown";

const statusOptions = [
  { value: "", label: "Semua" },
  { value: "Diajukan", label: "Diajukan" },
  { value: "Proses", label: "Proses" },
  { value: "Ditinjau", label: "Ditinjau" },
  { value: "Eskalasi", label: "Eskalasi" },
  { value: "Ditolak", label: "Ditolak" },
  { value: "Diubah", label: "Diubah" },
  { value: "Selesai", label: "Selesai" },
  { value: "Ditutup", label: "Ditutup" },
  { value: "Buka Kembali", label: "Buka Kembali" },
];

const TYPE_OPTIONS_VARIANTS = {
  default: [
    { value: "", label: "Semua" },
    { value: "INCIDENT", label: "Pengaduan" },
    { value: "REQUEST", label: "Request" },
    { value: "STAFFING", label: "Kepegawaian" },
    { value: "RENEWAL", label: "Pembaruan" },
  ],
  tiketSaya: [
    { value: "", label: "Semua" },
    { value: "INCIDENT", label: "Pengaduan" },
    { value: "REQUEST", label: "Permintaan" },
    { value: "STAFFING", label: "Kepegawaian" },
  ],
  tiketSayaAdminKota: [
    { value: "", label: "Semua" },
    { value: "INCIDENT", label: "Pengaduan" },
    { value: "REQUEST", label: "Permintaan" },
    { value: "STAFFING", label: "Kepegawaian" },
    { value: "RENEWAL", label: "Pembaruan" },
  ],
};

export default function TicketFilters({
  searchTerm,
  onSearchTermChange,
  statusFilter,
  onStatusChange,
  typeFilter,
  onTypeChange,
  sortOrder,
  onSortOrderChange,
  searchPlaceholder = "Cari berdasarkan judul, nama, atau ID...",
  typeOptionsVariant = "default",
  isDarkMode = false,
}) {
  const typeOptions =
    TYPE_OPTIONS_VARIANTS[typeOptionsVariant] || TYPE_OPTIONS_VARIANTS.default;

  return (
    <div className="flex flex-wrap gap-4 justify-start">
      <div className="relative w-[350px]">
        <input
          type="text"
          value={searchTerm}
          onChange={onSearchTermChange}
          placeholder={searchPlaceholder}
          className={`w-full py-1.5 pl-10 pr-4 text-sm rounded-full border-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-300 ${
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
          label="Urutkan"
          value={sortOrder}
          options={[
            { value: "terbaru", label: "Terbaru" },
            { value: "terlama", label: "Terlama" },
          ]}
          onChange={onSortOrderChange}
          size="short"
          isDarkMode={isDarkMode}
        />
      </div>
      <div className="w-auto">
        <CustomDropdown
          label="Status"
          value={statusFilter}
          options={statusOptions}
          onChange={onStatusChange}
          size="short"
          isDarkMode={isDarkMode}
        />
      </div>
      <div className="w-auto">
        <CustomDropdown
          label="Jenis"
          value={typeFilter}
          options={typeOptions}
          onChange={onTypeChange}
          size="short"
          isDarkMode={isDarkMode}
        />
      </div>
    </div>
  );
}
