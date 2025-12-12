import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import FeedbackForm from "../../components/forms/FeedbackForm.jsx";
import ResponsePopup from "../../components/ui/ResponsePopup.jsx";
import { createFeedback } from "../../services/feedbackService.js";
import { Loader } from "lucide-react";

const ROLE_TICKET_LIST_MAP = {
  admin_diskominfo: "/admin-kota/service-desk",
  admin_opd: "/admin-opd/tiket",
  pegawai_opd: "/opd/tiket-saya",
  user_opd: "/opd/tiket-saya",
  kasi: "/seksi/tiket",
  seksi: "/seksi/tiket",
  kabid: "/bidang/service-desk",
  bidang: "/bidang/service-desk",
  teknisi: "/teknisi/tiket",
  teknisi_pusat: "/teknisi/tiket",
};

const getTicketListByRole = () => {
  const userRole = localStorage.getItem("user_role");
  if (!userRole) return "/";
  
  const normalizedRole = userRole.toLowerCase().trim();
  
  // Try exact match first
  if (ROLE_TICKET_LIST_MAP[normalizedRole]) {
    return ROLE_TICKET_LIST_MAP[normalizedRole];
  }
  
  // Try to match by substring
  if (normalizedRole.includes("teknisi")) return "/teknisi/tiket";
  if (normalizedRole.includes("seksi") || normalizedRole.includes("kasi")) return "/seksi/tiket";
  if (normalizedRole.includes("bidang") || normalizedRole.includes("kabid")) return "/bidang/service-desk";
  if (normalizedRole.includes("admin_opd")) return "/admin-opd/tiket";
  if (normalizedRole.includes("admin") && normalizedRole.includes("kota")) return "/admin-kota/service-desk";
  if (normalizedRole.includes("opd") || normalizedRole.includes("pegawai")) return "/opd/tiket-saya";
  
  return "/";
};

export default function FeedbackPage() {
  const { ticketId } = useParams(); // This is now ticket code
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [popupData, setPopupData] = useState({});
  const [ticketCode, setTicketCode] = useState("");
  const [actualTicketId, setActualTicketId] = useState(""); // UUID for API
  const [isLoadingTicket, setIsLoadingTicket] = useState(true);

  useEffect(() => {
    const fetchTicketDetails = async () => {
      if (!ticketId) {
        setIsLoadingTicket(false);
        return;
      }

      try {
        const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
        const token = localStorage.getItem("jwt_token");
        
        // Fetch ticket detail using code to get id_ticket (UUID)
        const endpoint = token 
          ? `${API_BASE_URL}/api/tickets/detail/${encodeURIComponent(ticketId)}`
          : `${API_BASE_URL}/tickets/detail/${encodeURIComponent(ticketId)}`;
        
        const config = token ? {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        } : undefined;

        const response = await axios.get(endpoint, config);
        const data = response.data?.data || response.data;
        
        setTicketCode(data.code || ticketId);
        setActualTicketId(data.id_ticket || ticketId);
      } catch (error) {
        console.error("Failed to fetch ticket details:", error);
        // Fallback to using ticketId as both code and id
        setTicketCode(ticketId);
        setActualTicketId(ticketId);
      } finally {
        setIsLoadingTicket(false);
      }
    };

    fetchTicketDetails();
  }, [ticketId]);

  const handleSubmit = async (feedbackData) => {
    setIsSubmitting(true);
    
    try {
      await createFeedback(actualTicketId, feedbackData);
      setPopupData({
        type: "success",
        title: "Feedback Terkirim!",
        message: "Terima kasih! Feedback Anda telah berhasil dikirim.",
      });
    } catch (error) {
      console.error("Feedback submission error:", error);
      setPopupData({
        type: "error",
        title: "Terjadi Kesalahan",
        message:
          error.message || "Gagal mengirim feedback. Silakan coba lagi.",
      });
    } finally {
      setIsSubmitting(false);
      setShowPopup(true);
    }
  };

  const handleClosePopup = () => {
    setShowPopup(false);
    navigate(getTicketListByRole());
  };

  if (isLoadingTicket) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Loader className="animate-spin h-16 w-16 text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <FeedbackForm
        ticketCode={ticketCode}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />
      {showPopup && <ResponsePopup {...popupData} onClose={handleClosePopup} />}
    </div>
  );
}
