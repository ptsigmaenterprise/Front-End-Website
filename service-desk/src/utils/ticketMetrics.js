const STATUS_LABELS = {
  Pengajuan: "Baru",
  Proses: "Proses",
  Menunggu: "Menunggu",
  Selesai: "Selesai",
  Ditolak: "Ditolak",
};

const INTERNAL_STATUS_MAP = {
  Pengajuan: "OPEN",
  Proses: "IN_PROGRESS",
  Menunggu: "IN_PROGRESS",
  Selesai: "RESOLVED",
  Ditolak: "CLOSED",
};

const CATEGORY_LABELS = {
  SOFTWARE: "Software",
  HARDWARE: "Hardware",
  NETWORK: "Jaringan",
  INFRASTRUCTURE: "Infrastruktur",
  "LINK TO": "Terkait",
  ACCESS: "Akses",
  MAINTENANCE: "Pemeliharaan",
  INCIDENT: "Insiden",
  CONFIGURATION: "Konfigurasi",
  ENHANCEMENT: "Peningkatan",
  CONTENT: "Konten",
  OPTIMIZATION: "Optimasi",
  TRAINING: "Pelatihan",
  CAPACITY: "Kapasitas",
  PROCUREMENT: "Pengadaan",
  REPORT: "Laporan",
  MIGRATION: "Migrasi",
  SUPPORT: "Dukungan",
  INTEGRATION: "Integrasi",
  ASSESSMENT: "Assessment",
  NEW: "Baru",
  "": "Lainnya",
};

const TYPE_LABELS = {
  INCIDENT: "Pengaduan",
  REQUEST: "Permintaan",
};

export const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export const getTicketStatus = (ticket) => ticket?.status_ticket || "Pengajuan";

export const getStatusLabel = (status) =>
  STATUS_LABELS[status] || status || "Tidak Diketahui";

export const getInternalStatus = (ticket) =>
  INTERNAL_STATUS_MAP[getTicketStatus(ticket)] || "OPEN";

export const getTicketType = (ticket) =>
  ticket?.ticket_type === "REQUEST" ? "REQUEST" : "INCIDENT";

export const getTicketTypeLabel = (ticket) =>
  TYPE_LABELS[getTicketType(ticket)] || "Pengaduan";

export const isIncidentTicket = (ticket) => getTicketType(ticket) === "INCIDENT";

export const getTicketCategoryKey = (ticket) => {
  if (isIncidentTicket(ticket)) {
    return ticket?.incident_detail?.category_incident || "LAINNYA";
  }
  return ticket?.request_detail?.category_request || "LAINNYA";
};

export const getTicketCategoryLabel = (ticket) =>
  CATEGORY_LABELS[getTicketCategoryKey(ticket)] ||
  CATEGORY_LABELS[getTicketCategoryKey(ticket)?.toUpperCase?.()] ||
  "Lainnya";

export const getCategoryLabelFromKey = (key) =>
  CATEGORY_LABELS[key] ||
  CATEGORY_LABELS[key?.toUpperCase?.()] ||
  key ||
  "Lainnya";

export const getTicketPriority = (ticket) => {
  if (isIncidentTicket(ticket)) {
    return ticket?.incident_detail?.priority_level_incident || "Low";
  }
  return ticket?.request_detail?.priority_level || "Low";
};

export const getTicketUrgency = (ticket) => {
  if (isIncidentTicket(ticket)) {
    return ticket?.incident_detail?.urgency || "N/A";
  }
  return ticket?.request_detail?.urgency || "N/A";
};

export const getTicketImpact = (ticket) => {
  if (isIncidentTicket(ticket)) {
    return ticket?.incident_detail?.impact || "N/A";
  }
  return ticket?.request_detail?.impact || "N/A";
};

export const getTicketPublicId = (ticket) => {
  if (isIncidentTicket(ticket)) {
    return ticket?.incident_detail?.id_public_incident || "-";
  }
  return ticket?.request_detail?.id_public_request || "-";
};

export const getTicketTitle = (ticket) => {
  if (isIncidentTicket(ticket)) {
    return ticket?.incident_detail?.name_incident || "Insiden Tanpa Judul";
  }
  return ticket?.request_detail?.name_request || "Permintaan Tanpa Judul";
};

export const getTicketDescription = (ticket) => {
  if (isIncidentTicket(ticket)) {
    return (
      ticket?.incident_detail?.description_incident ||
      ticket?.note_ticket ||
      "-"
    );
  }
  return (
    ticket?.request_detail?.description_request ||
    ticket?.note_ticket ||
    "-"
  );
};

export const getTicketAttachment = (ticket) => {
  if (isIncidentTicket(ticket)) {
    return ticket?.incident_detail?.attachment_incident || null;
  }
  return ticket?.request_detail?.attachment_request || null;
};

export const getTicketCreatedAt = (ticket) => {
  if (!ticket?.created_at) {
    return null;
  }
  const created = new Date(ticket.created_at);
  return Number.isNaN(created.getTime()) ? null : created;
};

export const getTicketDisplayDate = (ticket) => {
  const created = getTicketCreatedAt(ticket);
  if (!created) {
    return "-";
  }
  return created.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

export const getReporterRole = (ticket) => ticket?.reporter_role || null;

export const getReporterName = (ticket) =>
  ticket?.reporter_name || "Tidak diketahui";

export const getReporterEmail = (ticket) =>
  ticket?.reporter_email || "Tidak tersedia";

export const getReporterPhone = (ticket) =>
  ticket?.reporter_phone || "Tidak tersedia";

export const getReporterAddress = (ticket) => {
  const incidentLocation =
    ticket?.incident_detail?.location_incident || ticket?.location_incident;
  const requestLocation =
    ticket?.request_detail?.location_request || ticket?.location_request;
  return (
    incidentLocation ||
    requestLocation ||
    ticket?.reporter_address ||
    ticket?.department_name_cache ||
    "-"
  );
};

export const getTechnicianName = (ticket) =>
  ticket?.technician_name || "Belum Ditugaskan";

export const countTicketsByStatus = (ticketList, status) =>
  ticketList.filter((ticket) => getTicketStatus(ticket) === status).length;

export const filterTicketsByRole = (ticketList, role) =>
  ticketList.filter((ticket) => getReporterRole(ticket) === role);

export const buildMonthlyTrend = (ticketList) => {
  const baseData = MONTH_NAMES.map((name) => ({
    name,
    masuk: 0,
    selesai: 0,
  }));

  ticketList.forEach((ticket) => {
    const created = getTicketCreatedAt(ticket);
    if (!created) {
      return;
    }
    const monthIndex = created.getMonth();
    baseData[monthIndex].masuk += 1;
    if (getTicketStatus(ticket) === "Selesai") {
      baseData[monthIndex].selesai += 1;
    }
  });

  return baseData.filter(
    (entry) => entry.masuk > 0 || entry.selesai > 0
  );
};

export const mapTicketToView = (ticket) => ({
  ticketId: getTicketPublicId(ticket),
  title: getTicketTitle(ticket),
  description: getTicketDescription(ticket),
  status: getInternalStatus(ticket),
  displayStatus: getTicketStatus(ticket),
  type: getTicketType(ticket),
  displayType: getTicketTypeLabel(ticket),
  name: getReporterName(ticket),
  date: getTicketDisplayDate(ticket),
  createdAt: ticket?.created_at || null,
  phone: getReporterPhone(ticket),
  email: getReporterEmail(ticket),
  address: getReporterAddress(ticket),
  category: getTicketCategoryKey(ticket),
  categoryLabel: getTicketCategoryLabel(ticket),
  urgency: getTicketUrgency(ticket),
  impact: getTicketImpact(ticket),
  priority: getTicketPriority(ticket),
  technician: getTechnicianName(ticket),
  attachmentUrl: getTicketAttachment(ticket),
  reporterRole: getReporterRole(ticket),
  _original: ticket,
});
