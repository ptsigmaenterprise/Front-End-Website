export const statusMap = {
  Pengajuan: "OPEN",
  Diajukan: "OPEN",
  Proses: "IN_PROGRESS",
  Validasi: "IN_PROGRESS",
  Eskalasi: "IN_PROGRESS",
  Selesai: "RESOLVED",
  Ditutup: "CLOSED",
  Ditolak: "REJECTED",
  Diubah: "MODIFIED",
  "Buka Kembali": "OPEN",
  "Tidak Diketahui": "UNKNOWN",
};

export const displayToInternalStatusMap = {
  Pengajuan: "OPEN",
  Diajukan: "OPEN",
  Proses: "IN_PROGRESS",
  Validasi: "IN_PROGRESS",
  Eskalasi: "IN_PROGRESS",
  Selesai: "RESOLVED",
  Ditutup: "CLOSED",
  Ditolak: "REJECTED",
  Diubah: "MODIFIED",
  "Buka Kembali": "OPEN",
  "Tidak Diketahui": "UNKNOWN",
};

export const adaptTicketData = (apiItem) => {
  if (!apiItem) return null;

  // Support nested payloads (ticketDetail/ticketData) without losing root-level helpers.
  const rawData = apiItem;
  const data = rawData.ticketDetail || rawData.ticketData || rawData;

  const lowercaseTypeHint = (
    data.type ||
    data.ticket_type ||
    rawData.type ||
    rawData.ticket_type ||
    ""
  )
    .toString()
    .toLowerCase();

  // Determine if the item is an Incident or a Request by checking for unique fields
  // and falling back to the `type` hint if supplied by the API.
  const incidentKeywords = [
    "incident",
    "insiden",
    "incident_report",
    "pengaduan",
    "aduan",
  ];
  const requestKeywords = [
    "request",
    "permintaan",
    "service_request",
  ];
  const renewalKeywords = ["renewal", "pembaruan"];
  const staffingKeywords = ["staffing", "kepegawaian"];

  const inferredIncident = incidentKeywords.some((keyword) =>
    lowercaseTypeHint.includes(keyword)
  );
  const inferredRequest = requestKeywords.some((keyword) =>
    lowercaseTypeHint.includes(keyword)
  );
  const inferredRenewal = renewalKeywords.some((keyword) =>
    lowercaseTypeHint.includes(keyword)
  ) || !!(data.name_renewal || data.code_renewal || data.id_renewal);
  const inferredStaffing = staffingKeywords.some((keyword) =>
    lowercaseTypeHint.includes(keyword)
  ) || !!(data.name_staffing || data.code_staffing);

  const isIncident =
    inferredIncident ||
    (!inferredRequest && !inferredRenewal && !inferredStaffing && !!(data.name_incident || data.id_public_incident));

  // --- Status Mapping ---
  // Unifies the status from different possible locations into a single variable.
  const apiStatus =
    data.status_ticket ||
    rawData.status_ticket ||
    data.status_renewal ||
    (data.ticket && data.ticket.status_ticket) ||
    (rawData.ticket && rawData.ticket.status_ticket) ||
    "Tidak Diketahui";

  const internalStatus = statusMap[apiStatus] || "OPEN";

  const createdAtSource =
    data.created_at ||
    data.date_incident ||
    data.date_request ||
    data.date_staffing ||
    data.date ||
    rawData.created_at ||
    null;
  const createdAtDate = createdAtSource ? new Date(createdAtSource) : null;

  const reporterName =
    data.reporter_name ||
    data.reporter?.name ||
    rawData.reporter_name ||
    rawData.reporter?.name ||
    data.ticket?.user_internal?.name_internal ||
    rawData.ticket?.user_internal?.name_internal ||
    "Tidak diketahui";

  const reporterPhone =
    data.reporter_phone ||
    data.phone ||
    data.reporter?.phone ||
    rawData.reporter_phone ||
    rawData.reporter?.phone ||
    data.ticket?.user_internal?.phone_internal ||
    rawData.ticket?.user_internal?.phone_internal ||
    "Tidak tersedia";

  const reporterEmail =
    data.reporter_email ||
    data.email ||
    data.reporter?.email ||
    rawData.reporter_email ||
    rawData.reporter?.email ||
    data.ticket?.user_internal?.email_internal ||
    rawData.ticket?.user_internal?.email_internal ||
    "Tidak tersedia";

  const ticketCode =
    data.code_incident ||
    data.code_request ||
    data.code_renewal ||
    data.code_staffing ||
    data.code ||
    rawData.code ||
    rawData.code_incident ||
    rawData.code_request ||
    rawData.code_staffing ||
    "";

  const displayType = isIncident
    ? "Insiden"
    : inferredRenewal
    ? "Pembaruan"
    : inferredStaffing
    ? "Kepegawaian"
    : "Permintaan";

  // --- Field Normalization ---
  // Use fallback fields (e.g., `name_incident` OR `name_request`) to handle both types.
  return {
    ticketId: ticketCode,
    title:
      data.name_incident ||
      data.name_request ||
      data.name_renewal ||
      data.name_staffing ||
      data.title ||
      rawData.title ||
      "-",
    description:
      data.description_incident ||
      data.description_request ||
      data.description ||
      rawData.description ||
      "Buka untuk melihat deskripsi lengkap...",

    status: internalStatus, // For filtering and logic (e.g., 'OPEN')
    displayStatus: apiStatus, // For display (e.g., 'Pengajuan')

    type: isIncident ? "INCIDENT" : inferredRenewal ? "RENEWAL" : inferredStaffing ? "STAFFING" : "REQUEST",
    displayType,

    name: reporterName,
    date: createdAtDate
      ? createdAtDate.toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        })
      : "-",
    createdAt: createdAtSource,

    phone: reporterPhone,
    email: reporterEmail,
    address:
      data.location_incident ||
      data.location_request ||
      data.location_staffing ||
      data.location ||
      rawData.location ||
      data.departement_name ||
      "Lokasi Tidak Tersedia",
    category:
      data.category_incident ||
      data.category_request ||
      data.category_staffing ||
      data.category ||
      "Umum",

    // Default values for fields not present in all views
    urgency: data.urgency || rawData.urgency || "N/A",
    impact: data.impact || rawData.impact || "N/A",
    priority: data.priority || rawData.priority || "N/A",
    technician:
      data.schedule?.name_teknisi ||
      rawData.schedule?.name_teknisi ||
      null,
    attachmentUrl:
      data.attachment_incident ||
      data.attachments?.[0]?.url ||
      data.attachments?.[0] ||
      rawData.attachment ||
      null,
    attachmentTeknisiUrl:
      data.attachment_teknisi ||
      rawData.attachment_teknisi ||
      data.schedule?.attachment_teknisi ||
      rawData.schedule?.attachment_teknisi ||
      null,
    schedule: data.schedule || rawData.schedule || null,
    note: data.note || rawData.note || null,
    asset: data.asset || rawData.asset || null,
    feedbackSubmitted:
      data.feedback_submitted ||
      rawData.feedback_submitted ||
      data.has_feedback ||
      rawData.has_feedback ||
      !!(data.feedback || rawData.feedback) ||
      false,

    // Include id_ticket for notification navigation
    id_ticket:
      data.id_ticket ||
      rawData.id_ticket ||
      data.id_renewal ||
      data.ticket_info?.id_ticket ||
      rawData.ticket_info?.id_ticket ||
      null,

    // Include hr_name for staffing tickets
    hr_name: data.hr_name || rawData.hr_name || null,

    _original: apiItem, // Keep the original item for debugging or other purposes
  };
};
