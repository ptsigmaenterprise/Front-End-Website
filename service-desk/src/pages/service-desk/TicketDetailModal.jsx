import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import { Loader, AlertCircle } from "lucide-react";

import MasyarakatTicketDetail from "../../components/service-desk/details/MasyarakatTicketDetail.jsx";
import SeksiTicketDetail from "../../components/service-desk/details/SeksiTicketDetail.jsx";
import TeknisiTicketDetail from "../../components/service-desk/details/TeknisiTicketDetail.jsx";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/$/,
  ""
);

// This function now expects the ticket object from the list view
// to contain the identifier needed for the API call.
const getTicketIdentifier = (ticket) => {
  if (!ticket) return null;
  // The new API uses the public code (e.g., REQ7OVC54) as the identifier.
  // Only use code or ticketId, NOT id_ticket (UUID) - API doesn't accept UUID
  return ticket.code || ticket.ticketId;
};

// New, simplified adapter for the flat API response
const adaptFlatTicketDetailResponse = (apiResponse) => {
  if (!apiResponse) return null;

  const data = apiResponse.data || apiResponse;
  const ticketType = data.type || "incident";

  const reporterName =
    data.reporter?.name ||
    data.reporter_name ||
    data.ticket?.user_internal?.name_internal ||
    "Tidak diketahui";
  const reporterEmail =
    data.reporter?.email ||
    data.reporter_email ||
    data.ticket?.user_internal?.email_internal ||
    "Tidak tersedia";
  const reporterPhone =
    data.reporter?.phone_number ||
    data.reporter?.phone ||
    data.reporter_phone ||
    data.ticket?.user_internal?.phone_internal ||
    "Tidak tersedia";

  const statusLabel =
    data.status_ticket || data.ticket_info?.status_ticket || "Tidak Diketahui";
  const statusMap = {
    Pengajuan: "OPEN",
    Diajukan: "OPEN",
    Proses: "IN_PROGRESS",
    Validasi: "IN_PROGRESS",
    Selesai: "RESOLVED",
    Ditutup: "CLOSED",
    Ditolak: "REJECTED",
    "Tidak Diketahui": "UNKNOWN",
    Eskalasi: "ESKALASI",
    Ditinjau: "DITINJAU",
    "Buka Kembali": "BUKA KEMBALI",
  };
  const normalizedStatus = statusMap[statusLabel] || "OPEN";

  const dateSource =
    data.date ||
    data.ticket_info?.created_at ||
    data.created_at ||
    data.createdAt ||
    null;

  let category =
    data.category || data.category_incident || data.category_request;

  if (!category && ticketType === "renewal") {
    category = "Pembaruan";
  }
  category = category || "Umum";

  // Handle assets array - convert to array format
  let assetFormatted = null;
  if (data.asset && Array.isArray(data.asset) && data.asset.length > 0) {
    // Multiple assets from API - check if nested structure
    assetFormatted = data.asset.map((assetItem) => {
      // Handle nested structure: { asset: {...}, asset_id: "..." }
      const assetData = assetItem.asset || assetItem;
      return {
        name: assetData.name || assetData.asset_name || "Tidak diketahui",
        asset_id: assetData.asset_id || assetItem.asset_id || assetData.id,
        category: assetData.category || assetData.asset_category,
        department: assetData.department || assetData.asset_department,
        sub_category: assetData.sub_category || assetData.asset_sub_category,
        serial_number: assetData.serial_number || assetData.asset_serial_number,
      };
    });
  } else if (
    data.assets &&
    Array.isArray(data.assets) &&
    data.assets.length > 0
  ) {
    // Alternative field name "assets"
    assetFormatted = data.assets.map((assetItem) => {
      const assetData = assetItem.asset || assetItem;
      return {
        name: assetData.name || assetData.asset_name || "Tidak diketahui",
        asset_id: assetData.asset_id || assetItem.asset_id || assetData.id,
        category: assetData.category || assetData.asset_category,
        department: assetData.department || assetData.asset_department,
        sub_category: assetData.sub_category || assetData.asset_sub_category,
        serial_number: assetData.serial_number || assetData.asset_serial_number,
      };
    });
  } else if (data.asset && !Array.isArray(data.asset)) {
    // Single asset (legacy format, not array)
    const assetData = data.asset.asset || data.asset;
    assetFormatted = {
      name: assetData.name || assetData.asset_name || "Tidak diketahui",
      asset_id: assetData.asset_id || assetData.id,
      category: assetData.category || assetData.asset_category,
      department: assetData.department || assetData.asset_department,
      sub_category: assetData.sub_category || assetData.asset_sub_category,
      serial_number: assetData.serial_number || assetData.asset_serial_number,
    };
  }

  // Handle teknisi - can be null, string, or object
  let technicianName = "Belum ditugaskan";
  if (data.teknisi) {
    if (typeof data.teknisi === "string") {
      technicianName = data.teknisi;
    } else if (data.teknisi.name) {
      technicianName = data.teknisi.name;
    }
  } else if (data.schedule?.name_teknisi) {
    technicianName = data.schedule.name_teknisi;
  }

  return {
    type: ticketType,
    title: data.title,
    date: dateSource || new Date().toISOString(),
    name: reporterName,
    ticketId: data.code || data.ticket?.code,
    id_ticket:
      data.ticket_info?.id_ticket || data.id_ticket || data.ticket?.id_ticket,
    phone: reporterPhone,
    email: reporterEmail,
    address:
      data.location ||
      data.location_incident ||
      data.location_request ||
      "Lokasi Tidak Tersedia",
    status: normalizedStatus,
    displayStatus: statusLabel,
    description: data.description,
    category: category,
    attachmentUrl:
      data.attachments?.[0]?.url ||
      data.attachments?.[0] ||
      data.attachment ||
      null,
    urgency: data.urgency || "Low",
    impact: data.impact || "Low",
    priority:
      (ticketType === "staffing"
        ? data.severity || data.priority
        : data.priority) || "Low",
    technician: technicianName,

    // Survey/Feedback field from API
    is_survey_filled:
      data.ticket_info?.is_survey_filled || data.is_survey_filled || false,

    // Reopen reason from API
    reason: data.reason || null,

    // Technician-specific data
    asset: assetFormatted,
    schedule: data.schedule || null,
    note:
      data.ticket_info?.note_ticket || data.reason || data.note_ticket || null,

    // Keep reporter and ticket_info for kasi view
    reporter: data.reporter || null,
    ticket_info: data.ticket_info || null,

    // Renewal specific fields
    patchId: data.patch_id || null,
    versionPatch: data.version_patch || null,
    targetGroup: data.target_group || null,
    prerequisite: data.prerequisite || data.prerequisites || null,

    // Staffing specific field
    hr_name: data.hr_name || null,

    // Keep a reference to the original data
    _original: data,
  };
};

export default function TicketDetailModal({
  ticket,
  onClose,
  isDarkMode = false,
  onTicketUpdated,
}) {
  const [detailedTicket, setDetailedTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!ticket) {
      setDetailedTicket(null);
      setError(null);
      return;
    }

    const fetchTicketDetails = async () => {
      setLoading(true);
      setError(null);

      try {
        if (!API_BASE_URL) {
          throw new Error(
            "Konfigurasi API tidak ditemukan. Silakan hubungi administrator."
          );
        }

        const identifier = getTicketIdentifier(ticket);
        if (!identifier) {
          const adaptedFromList = adaptFlatTicketDetailResponse(ticket);
          setDetailedTicket(adaptedFromList);
          setLoading(false);
          return;
        }

        const token = localStorage.getItem("jwt_token");
        const userRole = localStorage.getItem("user_role");
        const isTeknisi = userRole === "teknisi";
        const hasToken = Boolean(token);

        let endpoint = "";
        if (hasToken) {
          const isKasi = userRole === "kasi";
          let privatePath = `/api/tickets/detail`;

          if (isTeknisi) {
            privatePath = `/api/tickets/detail/teknisi`;
          } else if (isKasi) {
            privatePath = `/api/tickets/detail/kasi`;
          }

          endpoint = `${API_BASE_URL}${privatePath}/${encodeURIComponent(
            identifier
          )}`;
        } else {
          endpoint = `${API_BASE_URL}/tickets/detail/${encodeURIComponent(
            identifier
          )}`;
        }

        const axiosConfig = hasToken
          ? {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          : undefined;

        const response = await axios.get(endpoint, axiosConfig);

        const adaptedData = adaptFlatTicketDetailResponse(response.data);
        if (!adaptedData) {
          throw new Error("Gagal memproses data detail tiket.");
        }

        setDetailedTicket(adaptedData);
      } catch (err) {
        console.error("Gagal memuat detail tiket:", err);
        const message =
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Gagal memuat detail tiket. Silakan coba lagi.";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchTicketDetails();
  }, [ticket]);

  const renderContentByRole = () => {
    const userRole = localStorage.getItem("user_role");

    const props = {
      ticketData: detailedTicket,
      onClose,
      errorMessage: error,
      isDarkMode,
      onTicketUpdated,
    };

    switch (userRole) {
      case "kasi":
        return <SeksiTicketDetail {...props} />;
      case "teknisi":
        return <TeknisiTicketDetail {...props} />;
      case "pegawai_opd":
      default:
        return <MasyarakatTicketDetail {...props} />;
    }
  };

  if (!ticket) {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-start justify-center backdrop-blur-sm p-4 overflow-y-auto"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.4)" }}
      onClick={onClose}
    >
      {loading && (
        <div className="flex items-center justify-center my-auto">
          <Loader className="animate-spin h-16 w-16 text-white" />
        </div>
      )}
      {error && !loading && (
        <div className="flex items-center justify-center w-full my-auto">
          <div
            className={`border px-4 py-3 rounded-lg relative text-center ${
              isDarkMode
                ? "bg-red-900/30 border-red-400 text-red-300"
                : "bg-red-100 border-red-400 text-red-700"
            }`}
          >
            <AlertCircle className="inline-block mr-2" />
            <strong className="font-bold">Error!</strong>
            <span className="block sm:inline"> {error}</span>
          </div>
        </div>
      )}
      {detailedTicket && !loading && !error && renderContentByRole()}
    </div>,
    document.body
  );
}
