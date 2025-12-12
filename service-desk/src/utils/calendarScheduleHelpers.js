export const daysOfWeek = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export const normalizeDateKey = (date) => {
  if (!date) {
    return "";
  }
  return date.toISOString().split("T")[0];
};

export const adaptSchedule = (item) => {
  if (!item) {
    return null;
  }

  const detail = item.detail || {};
  const ticket = item.ticket || {};

  const dateSource =
    item.expected_at ||
    item.start_time ||
    detail.date_incident ||
    detail.date_request ||
    ticket.created_at ||
    item.end_time;

  const eventDate = dateSource ? new Date(dateSource) : null;
  if (!eventDate || Number.isNaN(eventDate.getTime())) {
    return null;
  }

  const title =
    detail.name_incident ||
    detail.name_request ||
    ticket.note_ticket ||
    "Penugasan";

  const location =
    detail.location_incident ||
    detail.location_request ||
    detail.location ||
    "Lokasi belum ditentukan";

  const code =
    detail.code_incident ||
    detail.code_request ||
    ticket.code ||
    ticket.id_ticket ||
    item.id_schedule;

  const status = ticket.status_ticket || "Tidak diketahui";
  const typeLabel = (item.type || detail.ticket_type || "Schedule")
    .toString()
    .toUpperCase();
  const priority =
    detail.priority_level_incident ||
    detail.priority_level_request ||
    detail.priority ||
    "-";

  return {
    id: item.id_schedule || `${code}-${dateSource}`,
    date: eventDate,
    dateKey: normalizeDateKey(eventDate),
    title,
    location,
    code,
    status,
    type: typeLabel,
    priority,
  };
};

export const groupEventsByDate = (events) => {
  const grouped = {};
  events.forEach((event) => {
    if (!grouped[event.dateKey]) {
      grouped[event.dateKey] = [];
    }
    grouped[event.dateKey].push(event);
  });
  return grouped;
};
