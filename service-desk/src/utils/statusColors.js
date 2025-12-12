// src/utils/statusColors.js
export const getStatusClass = (status, style = 'light') => {
  const baseClasses = "font-bold text-xs px-4 py-2 rounded-full inline-block text-center";

  if (style === 'dark') {
    switch (status?.toUpperCase()) {
      case "RESOLVED":
      case "SELESAI":
        return `${baseClasses} bg-emerald-900/40 text-emerald-200 border border-emerald-600`;
      case "IN_PROGRESS":
      case "PROSES":
      case "VALIDASI":
      case "AKTIF":
        return `${baseClasses} bg-yellow-900/40 text-yellow-200 border border-yellow-600`;
      case "OPEN":
      case "BARU":
      case "DIAJUKAN":
      case "PENGAJUAN":
        return `${baseClasses} bg-blue-900/40 text-blue-200 border border-blue-600`;
      case "PENDING":
        return `${baseClasses} bg-slate-700/40 text-slate-300 border border-slate-600`;
      case "PUBLISH":
        return `${baseClasses} bg-emerald-900/40 text-emerald-200 border border-emerald-600`;
      case "REVISION":
      case "MODIFIED":
        return `${baseClasses} bg-purple-900/40 text-purple-200 border border-purple-600`;
      case "DRAFT":
        return `${baseClasses} bg-gray-700/40 text-gray-300 border border-gray-600`;
      case "REJECTED":
      case "DITOLAK":
        return `${baseClasses} bg-red-900/40 text-red-200 border border-red-600`;
      case "CLOSED":
      case "DITUTUP":
        return `${baseClasses} bg-gray-700/40 text-gray-300 border border-gray-600`;
      case "ESKALASI":
        return `${baseClasses} bg-orange-900/40 text-orange-200 border border-orange-600`;
      case "DITINJAU":
        return `${baseClasses} bg-amber-900/40 text-amber-200 border border-amber-600`;
      case "BUKA KEMBALI":
        return `${baseClasses} bg-indigo-900/40 text-indigo-200 border border-indigo-600`;
      default:
        return `${baseClasses} bg-gray-700/40 text-gray-300 border border-gray-600`;
    }
  }

  if (style === 'solid') {
    switch (status?.toUpperCase()) {
      case "RESOLVED":
      case "SELESAI":
        return `${baseClasses} bg-green-500 text-white`;
      case "IN_PROGRESS":
      case "PROSES":
      case "VALIDASI":
      case "AKTIF":
        return `${baseClasses} bg-yellow-500 text-black`;
      case "OPEN":
      case "BARU":
      case "DIAJUKAN":
      case "PENGAJUAN":
        return `${baseClasses} bg-blue-500 text-white`;
      case "PENDING":
        return `${baseClasses} bg-slate-400 text-white`;
      case "PUBLISH":
        return `${baseClasses} bg-green-500 text-white`;
      case "REVISION":
      case "MODIFIED":
        return `${baseClasses} bg-purple-400 text-white`;
      case "DRAFT":
        return `${baseClasses} bg-gray-400 text-white`;
      case "REJECTED":
      case "DITOLAK":
        return `${baseClasses} bg-red-500 text-white`;
      case "CLOSED":
      case "DITUTUP":
        return `${baseClasses} bg-gray-500 text-white`;
      case "ESKALASI":
        return `${baseClasses} bg-orange-500 text-white`;
      case "DITINJAU":
        return `${baseClasses} bg-amber-500 text-white`;
      case "BUKA KEMBALI":
        return `${baseClasses} bg-indigo-500 text-white`;
      default:
        return `${baseClasses} bg-gray-500 text-white`;
    }
  }

  // 'light' style (default)
  switch (status?.toUpperCase()) {
    case "RESOLVED":
    case "SELESAI":
      return `${baseClasses} bg-green-100 text-green-800`;
    case "IN_PROGRESS":
    case "PROSES":
    case "VALIDASI":
    case "AKTIF":
      return `${baseClasses} bg-yellow-100 text-yellow-800`;
    case "OPEN":
    case "BARU":
    case "DIAJUKAN":
    case "PENGAJUAN":
      return `${baseClasses} bg-blue-100 text-blue-800`;
    case "PENDING":
      return `${baseClasses} bg-slate-200 text-slate-700`;
    case "PUBLISH":
      return `${baseClasses} bg-green-100 text-green-800`;
    case "REVISION":
    case "MODIFIED":
      return `${baseClasses} bg-purple-100 text-purple-800`;
    case "DRAFT":
      return `${baseClasses} bg-gray-100 text-gray-800`;
    case "REJECTED":
    case "DITOLAK":
      return `${baseClasses} bg-red-100 text-red-800`;
    case "CLOSED":
    case "DITUTUP":
      return `${baseClasses} bg-gray-100 text-gray-800`;
    case "ESKALASI":
      return `${baseClasses} bg-orange-100 text-orange-800`;
    case "DITINJAU":
      return `${baseClasses} bg-amber-100 text-amber-800`;
    case "BUKA KEMBALI":
      return `${baseClasses} bg-indigo-100 text-indigo-800`;
    default:
      return `${baseClasses} bg-blue-100 text-blue-800`;
  }
};
