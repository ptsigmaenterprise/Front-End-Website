import React from "react";
import { getTickets, getMyTickets, UnauthorizedError } from "../services/ticketService.js";

const DEFAULT_UNAUTHORIZED_MESSAGE =
  "Autentikasi dibutuhkan. Silakan login kembali.";
const DEFAULT_ERROR_MESSAGE =
  "Gagal mengambil data tiket. Silakan coba lagi nanti.";

export function useTickets({
  onUnauthorized,
  unauthorizedMessage = DEFAULT_UNAUTHORIZED_MESSAGE,
  errorMessage = DEFAULT_ERROR_MESSAGE,
} = {}) {
  const [tickets, setTickets] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  const fetchTickets = React.useCallback(async () => {
    setLoading(true);

    try {
      const token = localStorage.getItem("jwt_token");
      const data = await getTickets({ token });
      setTickets(data);
      setError(null);
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        setTickets([]);
        setError(unauthorizedMessage);
        if (onUnauthorized) {
          onUnauthorized();
        }
      } else {
        setTickets([]);
        setError(errorMessage);
        console.error("Error fetching tickets:", err);
        if (err?.response?.data) {
          console.error(
            "Ticket API error response:",
            JSON.stringify(err.response.data, null, 2)
          );
        }
      }
    } finally {
      setLoading(false);
    }
  }, [errorMessage, onUnauthorized, unauthorizedMessage]);

  React.useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  return { tickets, loading, error, refetch: fetchTickets };
}

export function useMyTickets({
  onUnauthorized,
  unauthorizedMessage = DEFAULT_UNAUTHORIZED_MESSAGE,
  errorMessage = DEFAULT_ERROR_MESSAGE,
} = {}) {
  const [tickets, setTickets] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  const fetchTickets = React.useCallback(async () => {
    setLoading(true);

    try {
      const token = localStorage.getItem("jwt_token");
      const data = await getMyTickets({ token });
      setTickets(data);
      setError(null);
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        setTickets([]);
        setError(unauthorizedMessage);
        if (onUnauthorized) {
          onUnauthorized();
        }
      } else {
        setTickets([]);
        setError(errorMessage);
        console.error("Error fetching my tickets:", err);
        if (err?.response?.data) {
          console.error(
            "My Tickets API error response:",
            JSON.stringify(err.response.data, null, 2)
          );
        }
      }
    } finally {
      setLoading(false);
    }
  }, [errorMessage, onUnauthorized, unauthorizedMessage]);

  React.useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  return { tickets, loading, error, refetch: fetchTickets };
}
