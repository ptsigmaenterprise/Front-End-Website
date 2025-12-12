export const formatTimeAgo = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return "Baru saja";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} menit lalu`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} jam lalu`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} hari lalu`;
  
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const getLabelColor = (label) => {
  switch (label?.toLowerCase()) {
    case "info":
    case "article":
    case "artikel":
      return "bg-blue-100 text-blue-700";
    case "warning":
      return "bg-yellow-100 text-yellow-700";
    case "error":
    case "urgent":
      return "bg-red-100 text-red-700";
    case "success":
      return "bg-green-100 text-green-700";
    case "problem":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

export const getNotificationType = (notification) => {
  const label = notification?.notification_label?.toUpperCase() || "";
  
  // Check notification_label field first (most reliable)
  if (label === "TICKET" || label.includes("TICKET") || label === "SLA_WARNING") {
    return "ticket";
  }
  
  if (label === "WAR_ROOM" || label === "WAR ROOM" || label.includes("WAR") || label.includes("ROOM")) {
    return "war_room";
  }
  
  // Fallback to other type checks
  const type = notification?.notif_type?.toLowerCase() || "";
  
  if (type.includes("war") || type.includes("room")) {
    return "war_room";
  }
  
  if (type.includes("ticket") || type.includes("tiket")) {
    return "ticket";
  }
  
  // Check header/message for clues
  const header = notification?.header?.toLowerCase() || "";
  const message = notification?.message?.toLowerCase() || "";
  
  if (header.includes("war") || header.includes("room") || message.includes("war") || message.includes("room")) {
    return "war_room";
  }
  
  // Check for war_room_id field
  if (notification?.war_room_id) {
    return "war_room";
  }
  
  return "ticket"; // Default to ticket
};

export const getTicketListUrlByRole = (role) => {
  const normalizedRole = role?.toLowerCase().trim() || "";
  
  // Exact matches
  switch (normalizedRole) {
    case "teknisi":
    case "teknisi_pusat":
      return "/teknisi/tiket";
    case "kasi":
    case "seksi":
      return "/seksi/tiket";
    case "kabid":
    case "bidang":
      return "/bidang/service-desk";
    case "admin_opd":
      return "/admin-opd/tiket";
    case "admin_kota":
    case "admin_diskominfo":
      return "/admin-kota/service-desk";
    case "opd":
    case "user_opd":
    case "pegawai_opd":
      return "/opd/tiket-saya";
    default:
      // Fallback: try to match by substring
      if (normalizedRole.includes("teknisi")) return "/teknisi/tiket";
      if (normalizedRole.includes("seksi") || normalizedRole.includes("kasi")) return "/seksi/tiket";
      if (normalizedRole.includes("bidang") || normalizedRole.includes("kabid")) return "/bidang/service-desk";
      if (normalizedRole.includes("admin_opd")) return "/admin-opd/tiket";
      if (normalizedRole.includes("admin") && normalizedRole.includes("kota")) return "/admin-kota/service-desk";
      if (normalizedRole.includes("opd") || normalizedRole.includes("pegawai")) return "/opd/tiket-saya";
      
      return null;
  }
};

export const getLayoutByRole = (role) => {
  const normalizedRole = role?.toLowerCase().trim() || "";
  
  switch (normalizedRole) {
    case "teknisi":
    case "teknisi_pusat":
      return "teknisi";
    case "kasi":
    case "seksi":
      return "seksi";
    case "kabid":
    case "bidang":
      return "bidang";
    case "admin_opd":
      return "admin-opd";
    case "admin_kota":
    case "admin_diskominfo":
      return "admin-kota";
    case "opd":
    case "user_opd":
    case "pegawai_opd":
      return "opd";
    default:
      // Fallback by substring
      if (normalizedRole.includes("teknisi")) return "teknisi";
      if (normalizedRole.includes("seksi") || normalizedRole.includes("kasi")) return "seksi";
      if (normalizedRole.includes("bidang") || normalizedRole.includes("kabid")) return "bidang";
      if (normalizedRole.includes("admin_opd")) return "admin-opd";
      if (normalizedRole.includes("admin") && normalizedRole.includes("kota")) return "admin-kota";
      if (normalizedRole.includes("opd")) return "opd";
      
      return "masyarakat";
  }
};
