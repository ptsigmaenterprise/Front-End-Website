import axios from "axios";
import { adaptTicketData } from "../utils/ticketAdapter.js";

export class UnauthorizedError extends Error {
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

const TICKETS_ENDPOINT = `${import.meta.env.VITE_API_BASE_URL}/api/tickets/view`;
const MY_TICKETS_ENDPOINT = `${import.meta.env.VITE_API_BASE_URL}/api/tickets/my-tickets`;

export async function getTickets({ token } = {}) {
  if (!token) {
    throw new UnauthorizedError("Authentication token not found");
  }

  const response = await axios.get(TICKETS_ENDPOINT, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const { regular_tasks, escalations, staffing } = response.data;

  let incidents = [];
  let requests = [];
  let renewals = [];
  let staffings = [];

  // Handle new structure with regular_tasks and escalations
  if (regular_tasks || escalations) {
    if (regular_tasks) {
      incidents.push(...(regular_tasks.incidents || []));
      requests.push(...(regular_tasks.requests || []));
      renewals.push(...(regular_tasks.renewals || []));
      staffings.push(...(regular_tasks.staffing || []));
    }
    if (escalations) {
      incidents.push(...(escalations.incidents || []));
      requests.push(...(escalations.requests || []));
      renewals.push(...(escalations.renewals || []));
      staffings.push(...(escalations.staffing || []));
    }
  } else {
    // Fallback to old flat structure
    incidents = response.data.incidents || [];
    requests = response.data.requests || [];
    renewals = response.data.renewals || [];
    staffings = response.data.staffing || [];
  }

  const rawList = [...incidents, ...requests, ...renewals, ...staffings];
  const allTickets = [];
  const seenIds = new Set();

  for (const item of rawList) {
    // Identify unique ID to deduplicate
    const uniqueId =
      item.id_ticket ||
      item.id_renewal ||
      item.code_incident ||
      item.code_request ||
      item.code_renewal ||
      item.code_staffing ||
      item.code;

    if (uniqueId) {
      if (!seenIds.has(uniqueId)) {
        seenIds.add(uniqueId);
        allTickets.push(item);
      }
    } else {
      // If no ID found, push it anyway (rare case)
      allTickets.push(item);
    }
  }

  allTickets.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return allTickets.map(adaptTicketData);
}

export async function getMyTickets({ token } = {}) {
  if (!token) {
    throw new UnauthorizedError("Authentication token not found");
  }

  const response = await axios.get(MY_TICKETS_ENDPOINT, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  // Handle my-tickets response structure: { tickets: { incidents: [], requests: [], renewals: [], staffing: [] } }
  const ticketsData = response.data.tickets || response.data;
  
  const incidents = ticketsData.incidents || [];
  const requests = ticketsData.requests || [];
  const renewals = ticketsData.renewals || [];
  const staffings = ticketsData.staffing || [];

  const rawList = [...incidents, ...requests, ...renewals, ...staffings];
  const allTickets = [];
  const seenIds = new Set();

  for (const item of rawList) {
    // Identify unique ID to deduplicate
    const uniqueId =
      item.id_ticket ||
      item.id_renewal ||
      item.code_incident ||
      item.code_request ||
      item.code_renewal ||
      item.code_staffing ||
      item.code;

    if (uniqueId) {
      if (!seenIds.has(uniqueId)) {
        seenIds.add(uniqueId);
        allTickets.push(item);
      }
    } else {
      // If no ID found, push it anyway (rare case)
      allTickets.push(item);
    }
  }

  allTickets.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return allTickets.map(adaptTicketData);
}
