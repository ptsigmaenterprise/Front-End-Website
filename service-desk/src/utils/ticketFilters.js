const normalize = (value) =>
  value?.toString().trim().toLowerCase() ?? "";

export function filterTickets(
  tickets,
  { searchTerm = "", statusFilter = "", typeFilter = "" } = {}
) {
  let result = Array.isArray(tickets) ? [...tickets] : [];

  if (searchTerm) {
    const query = normalize(searchTerm);
    result = result.filter((ticket) => {
      const titleMatch = normalize(ticket.title).includes(query);
      const nameMatch = normalize(ticket.name).includes(query);
      const idMatch = normalize(ticket.ticketId).includes(query);
      return titleMatch || nameMatch || idMatch;
    });
  }

  if (statusFilter) {
    const normalizedStatus = normalize(statusFilter);
    result = result.filter((ticket) => {
      const ticketStatus =
        normalize(ticket.displayStatus) || normalize(ticket.status);
      return ticketStatus === normalizedStatus;
    });
  }

  if (typeFilter) {
    result = result.filter((ticket) => ticket.type === typeFilter);
  }

  return result;
}

export function sortTickets(
  tickets,
  { column, order = "asc" } = {}
) {
  if (!column) {
    return tickets;
  }

  const sortedTickets = [...tickets];
  const direction = order === "desc" ? -1 : 1;

  sortedTickets.sort((a, b) => {
    const valueA = a[column];
    const valueB = b[column];

    if (column === "createdAt") {
      const dateA = new Date(valueA).getTime();
      const dateB = new Date(valueB).getTime();
      return (dateA - dateB) * direction;
    }

    if (valueA < valueB) return -1 * direction;
    if (valueA > valueB) return 1 * direction;
    return 0;
  });

  return sortedTickets;
}
