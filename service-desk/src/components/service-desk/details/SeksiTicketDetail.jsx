import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { getStatusClass } from "../../../utils/statusColors";
import {
  Calendar,
  MapPin,
  X,
  AlertCircle,
  Image,
  Hourglass,
  Phone,
  Mail,
  Archive,
  FilePenLine,
  XCircle,
  CheckCircle,
  User,
} from "lucide-react";
import { useHideFooter } from "../../../hooks/useHideFooter.js";

import {
  SuccessPopup,
  AttachmentPopup,
  DetailItem,
  AssetDetailPopup,
  TicketNote,
  isRejectedStatus,
} from "./seksi-ticket";

const RenewalDetailPopup = ({ data, onClose, isDarkMode }) => (
  <div
    className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
    onClick={onClose}
  >
    <div
      className={`rounded-lg shadow-xl w-full max-w-lg ${isDarkMode ? "bg-gray-800" : "bg-white"}`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className={`px-6 py-4 rounded-t-lg flex justify-between items-center ${isDarkMode ? "bg-indigo-600 text-white" : "bg-indigo-500 text-white"}`}>
        <h3 className="text-xl font-bold">Detail Pembaruan</h3>
        <button onClick={onClose} className={isDarkMode ? "text-indigo-200 hover:text-white" : "text-indigo-200 hover:text-white"}>
          <X size={24} />
        </button>
      </div>
      <div className={`p-6 rounded-b-lg text-sm space-y-2 ${isDarkMode ? "bg-gray-800 text-gray-300" : "bg-white text-gray-800"}`}>
        <p><strong>ID Patch:</strong> {data.patchId || "-"}</p>
        <p><strong>Versi Patch:</strong> {data.versionPatch || "-"}</p>
        <p><strong>Target Group:</strong> {data.targetGroup || "-"}</p>
        {data.prerequisite && <p><strong>Prasyarat:</strong> {data.prerequisite}</p>}
      </div>
    </div>
  </div>
);

export default function SeksiTicketDetail({
  ticketData,
  onClose,
  errorMessage,
  onTicketUpdated,
  isDarkMode,
}) {
  useHideFooter(true);
  const [editedData, setEditedData] = useState(ticketData);
  const [isAttachmentOpen, setIsAttachmentOpen] = useState(false);
  const [isAssetDetailOpen, setIsAssetDetailOpen] = useState(false);
  const [isRenewalDetailOpen, setIsRenewalDetailOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [recommendedTechnicians, setRecommendedTechnicians] = useState([]);
  const [loadingTechnicians, setLoadingTechnicians] = useState(false);
  const currentStatusLabel = editedData?.displayStatus || editedData?.status;
  const isTicketRejected = isRejectedStatus(currentStatusLabel);
  const isTicketEscalation = currentStatusLabel?.toUpperCase() === "ESKALASI";
  const isTicketDitinjau = currentStatusLabel?.toUpperCase() === "DITINJAU";
  const isTicketProses = currentStatusLabel?.toUpperCase() === "PROSES";
  const isTicketSelesai = currentStatusLabel?.toUpperCase() === "SELESAI";
  const isTicketClosed =
    currentStatusLabel?.toUpperCase() === "DITUTUP" ||
    currentStatusLabel?.toUpperCase() === "CLOSED";
  const isTicketDiajukan = ["DIAJUKAN", "PENGAJUAN"].includes(
    currentStatusLabel?.toUpperCase()
  );
  const [isApprovingEscalation, setIsApprovingEscalation] = useState(false);
  const [isRejectingEscalation, setIsRejectingEscalation] = useState(false);
  const [isClosingTicket, setIsClosingTicket] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  const handleSuccessClose = () => {
    setShowSuccessPopup(false);
    setSuccessMessage("");
    if (onTicketUpdated) {
      onTicketUpdated();
    }
    onClose();
  };

  useEffect(() => {
    setEditedData(ticketData);
    setIsEditing(false);
    setIsRejecting(false);
    setIsRejectingEscalation(false);
    setIsClosingTicket(false);
  }, [ticketData]);

  const fetchRecommendedTechnicians = async () => {
    setLoadingTechnicians(true);
    try {
      const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
        /\/$/,
        ""
      );
      const token = localStorage.getItem("jwt_token");

      const response = await fetch(
        `${API_BASE_URL}/api/tickets/recommend-teknisi/${editedData.ticketId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Gagal mengambil rekomendasi teknisi");
      }

      const data = await response.json();
      setRecommendedTechnicians(data.recommended_technicians || []);
    } catch (error) {
      console.error("Error fetching recommended technicians:", error);
      setRecommendedTechnicians([]);
    } finally {
      setLoadingTechnicians(false);
    }
  };

  const handleEditClick = () => {
    setIsRejecting(false);
    setIsEditing(true);
    fetchRecommendedTechnicians();
  };

  const urgencyOptions = [
    { value: "Low", label: "Low" },
    { value: "Medium", label: "Medium" },
    { value: "High", label: "High" },
  ];

  const handleFieldChange = (field, value) => {
    setEditedData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
        /\/$/,
        ""
      );
      const token = localStorage.getItem("jwt_token");
      const ticketCode = editedData.ticketId || ticketData.ticketId;

      if (!ticketCode) {
        throw new Error("Kode Ticket tidak ditemukan");
      }

      const payload = {
        status_ticket: "Proses",
      };

      if (editedData.urgency) {
        payload.urgency = editedData.urgency;
      }
      if (editedData.impact) {
        payload.impact = editedData.impact;
      }
      if (editedData.note !== undefined) {
        payload.note_ticket = editedData.note || "";
      }
      if (editedData.selectedTechnicianId) {
        payload.teknisi_id = editedData.selectedTechnicianId;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/tickets/update/kasi/${ticketCode}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Gagal menyimpan perubahan");
      }

      setIsEditing(false);
      setIsRejecting(false);
      setSuccessMessage("Perubahan berhasil disimpan!");
      setShowSuccessPopup(true);
    } catch (error) {
      console.error("Error saving changes:", error);
      alert(error.message || "Gagal menyimpan perubahan. Silakan coba lagi.");
    } finally {
      setIsSaving(false);
    }
  };

  const resetEditingState = () => {
    setEditedData(ticketData);
    setIsEditing(false);
    setIsRejecting(false);
    setIsRejectingEscalation(false);
    setIsClosingTicket(false);
  };

  const handleCancel = () => {
    resetEditingState();
  };

  const handleRejectClick = () => {
    setIsEditing(false);
    setIsRejecting(true);
    if (editedData.note === undefined || editedData.note === null) {
      handleFieldChange("note", "");
    }
  };

  const handleRejectCancel = () => {
    resetEditingState();
  };

  const handleCloseTicketClick = () => {
    setIsEditing(false);
    setIsRejecting(false);
    setIsRejectingEscalation(false);
    setIsClosingTicket(true);
    if (editedData.note === undefined || editedData.note === null) {
      handleFieldChange("note", "");
    }
  };

  const handleCloseTicketCancel = () => {
    setIsClosingTicket(false);
    resetEditingState();
  };

  const handleCloseTicketSubmit = async () => {
    if (!editedData.note || editedData.note.trim() === "") {
      alert("Harap isi catatan sebelum menutup tiket.");
      return;
    }

    setIsSaving(true);
    try {
      const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
        /\/$/,
        ""
      );
      const token = localStorage.getItem("jwt_token");
      const ticketCode = editedData.ticketId || ticketData.ticketId;

      if (!ticketCode) {
        throw new Error("Kode Ticket tidak ditemukan");
      }

      const payload = {
        status_ticket: "Selesai",
        note_ticket: editedData.note.trim(),
      };

      const response = await fetch(
        `${API_BASE_URL}/api/tickets/update/kasi/${ticketCode}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Gagal menutup tiket");
      }

      setEditedData((prev) => ({
        ...prev,
        status: "RESOLVED",
        displayStatus: "Selesai",
      }));

      setIsClosingTicket(false);
      setSuccessMessage("Tiket berhasil ditutup.");
      setShowSuccessPopup(true);
    } catch (error) {
      console.error("Error closing ticket:", error);
      alert(error.message || "Gagal menutup tiket. Silakan coba lagi.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleApproveEscalation = async () => {
    setIsApprovingEscalation(true);
    try {
      const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
        /\/$/,
        ""
      );
      const token = localStorage.getItem("jwt_token");
      const ticketCode = editedData.ticketId || ticketData.ticketId;

      if (!ticketCode) {
        throw new Error("Kode Ticket tidak ditemukan");
      }

      const payload = {
        status_ticket: "Eskalasi",
      };

      if (editedData.urgency) {
        payload.urgency = editedData.urgency;
      }
      if (editedData.impact) {
        payload.impact = editedData.impact;
      }
      if (editedData.note !== undefined) {
        payload.note_ticket = editedData.note || "";
      }

      const response = await fetch(
        `${API_BASE_URL}/api/tickets/update/kasi/${ticketCode}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Gagal menyetujui eskalasi");
      }

      setEditedData((prev) => ({
        ...prev,
        status: "ESKALASI",
        displayStatus: "Eskalasi",
      }));

      setSuccessMessage("Eskalasi berhasil disetujui.");
      setShowSuccessPopup(true);
    } catch (error) {
      console.error("Error approving escalation:", error);
      alert(error.message || "Gagal menyetujui eskalasi. Silakan coba lagi.");
    } finally {
      setIsApprovingEscalation(false);
    }
  };

  const handleRejectEscalationClick = () => {
    setIsRejectingEscalation(true);
    if (editedData.note === undefined || editedData.note === null) {
      handleFieldChange("note", "");
    }
  };

  const handleRejectEscalationCancel = () => {
    setEditedData(ticketData);
    setIsRejectingEscalation(false);
  };

  const handleRejectEscalationSubmit = async () => {
    if (!editedData.note || editedData.note.trim() === "") {
      alert("Harap isi catatan sebelum menolak eskalasi.");
      return;
    }

    setIsSaving(true);
    try {
      const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
        /\/$/,
        ""
      );
      const token = localStorage.getItem("jwt_token");
      const ticketCode = editedData.ticketId || ticketData.ticketId;

      if (!ticketCode) {
        throw new Error("Kode Ticket tidak ditemukan");
      }

      const payload = {
        status_ticket: "Proses",
        note_ticket: editedData.note.trim(),
      };

      if (editedData.urgency) {
        payload.urgency = editedData.urgency;
      }
      if (editedData.impact) {
        payload.impact = editedData.impact;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/tickets/update/kasi/${ticketCode}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Gagal menolak eskalasi");
      }

      setEditedData((prev) => ({
        ...prev,
        status: "PROSES",
        displayStatus: "Proses",
      }));

      setIsRejectingEscalation(false);
      setSuccessMessage("Eskalasi ditolak. Status tiket kembali ke Proses.");
      setShowSuccessPopup(true);
    } catch (error) {
      console.error("Error rejecting escalation:", error);
      alert(error.message || "Gagal menolak eskalasi. Silakan coba lagi.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleRejectSubmit = async () => {
    if (!editedData.note || editedData.note.trim() === "") {
      alert("Harap isi catatan sebelum menolak tiket.");
      return;
    }

    setIsSaving(true);
    try {
      const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
        /\/$/,
        ""
      );
      const token = localStorage.getItem("jwt_token");
      const ticketCode = editedData.ticketId || ticketData.ticketId;

      if (!ticketCode) {
        throw new Error("Kode Ticket tidak ditemukan");
      }

      const payload = {
        status_ticket: "Ditolak",
        note_ticket: editedData.note.trim(),
      };

      const response = await fetch(
        `${API_BASE_URL}/api/tickets/update/kasi/${ticketCode}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Gagal menolak tiket");
      }

      setEditedData((prev) => ({
        ...prev,
        status: "REJECTED",
        displayStatus: "Ditolak",
      }));

      setIsRejecting(false);
      setSuccessMessage("Tiket berhasil ditolak.");
      setShowSuccessPopup(true);
    } catch (error) {
      console.error("Error rejecting ticket:", error);
      alert(error.message || "Gagal menolak tiket. Silakan coba lagi.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div
        className={`rounded-2xl shadow-xl w-full max-w-4xl my-8 mx-auto flex flex-col relative ${isDarkMode ? "bg-gray-950 text-gray-100" : "bg-gray-100 text-gray-800"}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="bg-indigo-500 px-6 py-4 text-white rounded-t-xl relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-6 text-indigo-200 hover:text-white transition-colors"
            aria-label="Tutup modal"
          >
            <X size={24} />
          </button>
          <h2 className="text-4xl font-bold mb-2 pr-10">{editedData.title}</h2>
          <div className="flex items-center text-indigo-100 text-sm">
            <Calendar size={16} className="mr-2" />
            <span>
              {new Date(editedData.date).toLocaleDateString("id-ID", {
                dateStyle: "long",
              })}
            </span>
          </div>
        </div>

        <div className={`px-6 py-3 flex flex-wrap gap-4 justify-between items-center ${isDarkMode ? "bg-gray-900 text-gray-100 border-t border-gray-800" : "bg-white text-gray-700"}`}>
          <h3 className={`text-2xl font-extrabold ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`}>
            {editedData.name}
          </h3>
          <span className={`text-sm font-semibold px-4 py-1 rounded-full ${isDarkMode ? "bg-gray-800 text-gray-100" : "bg-gray-200 text-gray-700"}`}>
            Id Tiket: {editedData.ticketId || "-"}
          </span>
        </div>

        <div className={`flex flex-wrap md:flex-nowrap items-stretch text-sm ${isDarkMode ? "bg-indigo-600" : "bg-indigo-500"}`}>
          <div className="p-3 flex-1 flex items-center justify-center truncate text-white">
            <Phone size={16} className="mr-2 flex-shrink-0" />
            {editedData.phone}
          </div>
          <div className={`p-3 flex-1 flex items-center justify-center truncate text-white ${isDarkMode ? "border-l border-indigo-500" : "border-l border-indigo-400"}`}>
            <Mail size={16} className="mr-2 flex-shrink-0" />
            {editedData.email}
          </div>
          <div className={`p-3 flex-1 flex items-center justify-center truncate text-white ${isDarkMode ? "border-l border-indigo-500" : "border-l border-indigo-400"}`}>
            <MapPin size={16} className="mr-2 flex-shrink-0" />
            <span className="truncate">{editedData.address}</span>
          </div>
          <div className={`p-2 flex items-center ${isDarkMode ? "border-l border-indigo-500" : "border-l border-indigo-400"}`}>
            <span className={getStatusClass(editedData.displayStatus, isDarkMode ? "dark" : "light")}>
              {editedData.displayStatus?.toUpperCase?.() ||
                editedData.displayStatus}
            </span>
          </div>
        </div>

        <div className="p-6">
          {errorMessage && (
            <div className={`mb-4 flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${isDarkMode ? "border-amber-700 bg-amber-900/20 text-amber-300" : "border-amber-300 bg-amber-50 text-amber-800"}`}>
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-4">
            <div className="md:col-span-3 -mt-4 md:-mt-8">
              <div className="bg-transparent rounded-lg py-4 flex items-center">
                <span className="bg-indigo-500 text-white text-sm font-bold px-2 py-1 rounded-l-full rounded-r-none w-32 text-center inline-block">
                  Kategori
                </span>
                <span className={`ring-2 ring-inset ring-indigo-500 text-sm font-bold px-4 py-1 rounded-r-full rounded-l-none flex-1 ${isDarkMode ? "bg-gray-900 text-indigo-100" : "bg-white text-indigo-500"}`}>
                  {editedData.category || "N/A"}
                </span>
              </div>
            </div>

            <div className="md:col-span-2 -mt-3 md:-mt-6 flex flex-col">
              <div className={`rounded-lg px-6 pt-2 pb-6 flex-1 flex flex-col gap-4 relative min-h-[200px] ${isDarkMode ? "bg-gray-900 text-gray-100 border-2 border-indigo-500/60" : "bg-white text-gray-700 border-2 border-indigo-500"}`}>
                <p className={isDarkMode ? "text-gray-300" : "text-gray-700"}>{editedData.description}</p>
                <div className="absolute bottom-2 left-6 right-6 flex justify-between items-center">
                  {editedData.attachmentUrl && (
                    <button
                      onClick={() => setIsAttachmentOpen(true)}
                      className={`inline-flex items-center gap-2 text-sm font-bold hover:underline ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`}
                    >
                      <Image size={18} />
                      <span>Lihat Bukti Laporan</span>
                    </button>
                  )}
                  <div className={`flex items-center gap-1 text-sm font-semibold ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`}>
                    <Hourglass size={16} />
                    <span>Estimasi: -</span>
                  </div>
                </div>
              </div>
              <TicketNote
                note={editedData.note}
                isEditing={
                  isEditing || isRejecting || isRejectingEscalation || isClosingTicket
                }
                onChange={(value) => handleFieldChange("note", value)}
                isRejected={isTicketRejected}
                isEscalation={isTicketEscalation}
                isDitinjau={isTicketDitinjau}
                isDarkMode={isDarkMode}
              />
            </div>

            <div className="-mt-3 md:-mt-6 flex flex-col gap-4">
              <div className={`rounded-lg p-4 space-y-3 ${isDarkMode ? "bg-gray-900 text-gray-100 border-2 border-indigo-500/60" : "bg-white text-gray-700 border-2 border-indigo-500"}`}>
                <DetailItem
                  label="Urgensi"
                  value={editedData.urgency}
                  options={urgencyOptions}
                  level={editedData.urgency}
                  isEditing={isEditing}
                  onChange={(value) => handleFieldChange("urgency", value)}
                  isDarkMode={isDarkMode}
                />
                <DetailItem
                  label="Dampak"
                  value={editedData.impact}
                  options={urgencyOptions}
                  level={editedData.impact}
                  isEditing={isEditing}
                  onChange={(value) => handleFieldChange("impact", value)}
                  isDarkMode={isDarkMode}
                />
                <DetailItem
                  label="Prioritas"
                  value={editedData.priority}
                  options={urgencyOptions}
                  level={editedData.priority}
                  onChange={(value) => handleFieldChange("priority", value)}
                  isDarkMode={isDarkMode}
                />
              </div>

              {editedData.type?.toUpperCase() === "STAFFING" || editedData.displayType === "Kepegawaian" ? (
                <div className={`rounded-lg p-4 ${isDarkMode ? "bg-gray-900 text-gray-100 border-2 border-purple-500/60" : "bg-white text-gray-700 border-2 border-purple-500"}`}>
                  <div className="flex justify-between items-center mb-3">
                    <span className="bg-purple-500 text-white text-sm font-bold px-4 py-1 rounded-full flex items-center">
                      <Archive size={16} className="mr-2" />
                      HR
                    </span>
                  </div>
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold ${isDarkMode ? "bg-purple-900/50 text-purple-300" : "bg-purple-100 text-purple-700"}`}>
                      {editedData.hr_name || "HR tidak tersedia"}
                    </span>
                  </div>
                </div>
              ) : editedData.type?.toUpperCase() === "RENEWAL" ? (
                <div className={`rounded-lg p-4 ${isDarkMode ? "bg-gray-900 text-gray-100 border-2 border-indigo-500/60" : "bg-white text-gray-700 border-2 border-indigo-500"}`}>
                  <div className="flex justify-between items-center mb-3">
                    <span className="bg-indigo-500 text-white text-sm font-bold px-4 py-1 rounded-full flex items-center">
                      <Archive size={16} className="mr-2" />
                      Pembaruan
                    </span>
                    <button
                      onClick={() => setIsRenewalDetailOpen(true)}
                      className={`text-xs font-semibold hover:underline ${isDarkMode ? "text-indigo-300" : "text-indigo-600"}`}
                    >
                      detail
                    </button>
                  </div>
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold ${isDarkMode ? "bg-indigo-900/50 text-indigo-300" : "bg-indigo-100 text-indigo-700"}`}>
                      {editedData.versionPatch ? `Versi: ${editedData.versionPatch}` : "Detail Patch"}
                    </span>
                  </div>
                </div>
              ) : (
                <div className={`rounded-lg p-4 ${isDarkMode ? "bg-gray-900 text-gray-100 border-2 border-indigo-500/60" : "bg-white text-gray-700 border-2 border-indigo-500"}`}>
                  <div className="flex justify-between items-center mb-3">
                    <span className="bg-indigo-500 text-white text-sm font-bold px-4 py-1 rounded-full flex items-center">
                      <Archive size={16} className="mr-2" />
                      Aset
                    </span>
                    {editedData.asset && (Array.isArray(editedData.asset) ? editedData.asset.length > 0 : true) && (
                      <button
                        onClick={() => setIsAssetDetailOpen(true)}
                        className={`text-xs font-semibold hover:underline ${isDarkMode ? "text-indigo-300" : "text-indigo-600"}`}
                      >
                        detail
                      </button>
                    )}
                  </div>
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold ${isDarkMode ? "bg-indigo-900/50 text-indigo-300" : "bg-indigo-100 text-indigo-700"}`}>
                      {Array.isArray(editedData.asset) 
                        ? editedData.asset.length > 1
                          ? `${editedData.asset.length} Aset`
                          : editedData.asset[0]?.name || "Tidak ada aset"
                        : editedData.asset?.name || "Tidak ada aset"}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="-mt-2 md:col-span-3">
              <div className={`rounded-lg p-4 ${isDarkMode ? "bg-gray-900 text-gray-100 border-2 border-indigo-500/60" : "bg-white text-gray-700 border-2 border-indigo-500"}`}>
                <div className="flex justify-between items-center mb-3">
                  <span className="bg-indigo-500 text-white text-sm font-bold px-4 py-1 rounded-full flex items-center">
                    <User size={16} className="mr-2" />
                    Teknisi
                  </span>
                </div>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  {isEditing ? (
                    <>
                      {loadingTechnicians ? (
                        <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${isDarkMode ? "bg-indigo-900 text-indigo-100" : "bg-gray-100 text-gray-700"}`}>
                          Memuat...
                        </span>
                      ) : recommendedTechnicians.length > 0 ? (
                        <select
                          value={editedData.selectedTechnicianId || ""}
                          onChange={(e) => {
                            const selectedTech = recommendedTechnicians.find(
                              (tech) => tech.user_id === e.target.value
                            );
                            handleFieldChange(
                              "selectedTechnicianId",
                              e.target.value
                            );
                            handleFieldChange(
                              "technician",
                              selectedTech?.name || ""
                            );
                          }}
                          className={`w-auto max-w-xs px-3 py-1.5 rounded-full border-2 text-xs font-semibold focus:outline-none focus:ring-2 ${isDarkMode ? "bg-indigo-900 border-indigo-500 text-indigo-100 focus:ring-indigo-400" : "bg-indigo-50 border-indigo-300 text-indigo-700 focus:ring-indigo-400"}`}
                        >
                          <option value="">Pilih Teknisi</option>
                          {recommendedTechnicians.map((tech) => (
                            <option key={tech.user_id} value={tech.user_id}>
                              {tech.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100 text-amber-700 text-xs font-semibold">
                          Tidak ada rekomendasi
                        </span>
                      )}
                    </>
                  ) : (
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold ${isDarkMode ? "bg-indigo-900/50 text-indigo-300" : "bg-indigo-100 text-indigo-700"}`}>
                      {editedData.technician || "Belum ditugaskan"}
                    </span>
                  )}
                  <div className="flex items-center gap-2">
                    {isEditing ? (
                      <>
                        <button
                          onClick={handleSave}
                          disabled={isSaving}
                          className="bg-green-500 text-white px-4 py-2 rounded-full hover:bg-green-600 text-xs font-semibold flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <CheckCircle size={16} className="mr-2" />
                          {isSaving ? "MENYIMPAN..." : "SIMPAN"}
                        </button>
                        <button
                          onClick={handleCancel}
                          disabled={isSaving}
                          className="bg-gray-500 text-white px-4 py-2 rounded-full hover:bg-gray-600 text-xs font-semibold flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <XCircle size={16} className="mr-2" />
                          BATAL
                        </button>
                      </>
                    ) : isRejecting ? (
                      <>
                        <button
                          onClick={handleRejectSubmit}
                          disabled={isSaving}
                          className="bg-red-500 text-white px-4 py-2 rounded-full hover:bg-red-600 text-xs font-semibold flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <XCircle size={16} className="mr-2" />
                          {isSaving ? "MENOLAK..." : "TOLAK TIKET"}
                        </button>
                        <button
                          onClick={handleRejectCancel}
                          disabled={isSaving}
                          className="bg-gray-500 text-white px-4 py-2 rounded-full hover:bg-gray-600 text-xs font-semibold flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <XCircle size={16} className="mr-2" />
                          BATAL
                        </button>
                      </>
                    ) : isRejectingEscalation ? (
                      <>
                        <button
                          onClick={handleRejectEscalationSubmit}
                          disabled={isSaving}
                          className="bg-red-500 text-white px-4 py-2 rounded-full hover:bg-red-600 text-xs font-semibold flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <XCircle size={16} className="mr-2" />
                          {isSaving ? "MENOLAK..." : "TOLAK ESKALASI"}
                        </button>
                        <button
                          onClick={handleRejectEscalationCancel}
                          disabled={isSaving}
                          className="bg-gray-500 text-white px-4 py-2 rounded-full hover:bg-gray-600 text-xs font-semibold flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <XCircle size={16} className="mr-2" />
                          BATAL
                        </button>
                      </>
                    ) : isClosingTicket ? (
                      <>
                        <button
                          onClick={handleCloseTicketSubmit}
                          disabled={isSaving}
                          className="bg-green-500 text-white px-4 py-2 rounded-full hover:bg-green-600 text-xs font-semibold flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <CheckCircle size={16} className="mr-2" />
                          {isSaving ? "MENYIMPAN..." : "SIMPAN"}
                        </button>
                        <button
                          onClick={handleCloseTicketCancel}
                          disabled={isSaving}
                          className="bg-gray-500 text-white px-4 py-2 rounded-full hover:bg-gray-600 text-xs font-semibold flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <XCircle size={16} className="mr-2" />
                          BATAL
                        </button>
                      </>
                    ) : (
                      <>
                        {!isTicketRejected && !isTicketClosed && (
                          <>
                            {isTicketDitinjau ? (
                              <>
                                <button
                                  onClick={handleApproveEscalation}
                                  disabled={isApprovingEscalation}
                                  className="bg-green-500 text-white px-4 py-2 rounded-full hover:bg-green-600 text-xs font-semibold flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  <CheckCircle size={16} className="mr-2" />
                                  {isApprovingEscalation ? "MENYETUJUI..." : "SETUJUI ESKALASI"}
                                </button>
                                <button
                                  onClick={handleRejectEscalationClick}
                                  className="bg-red-500 text-white px-4 py-2 rounded-full hover:bg-red-600 text-xs font-semibold flex items-center"
                                >
                                  <XCircle size={16} className="mr-2" />
                                  TOLAK ESKALASI
                                </button>
                              </>
                            ) : isTicketDiajukan ? (
                              <>
                                <button
                                  onClick={handleEditClick}
                                  className="bg-yellow-500 text-white px-4 py-2 rounded-full hover:bg-yellow-600 text-xs font-semibold flex items-center"
                                >
                                  <FilePenLine size={16} className="mr-2" />
                                  EDIT
                                </button>
                                <button
                                  onClick={handleRejectClick}
                                  className="bg-red-500 text-white px-4 py-2 rounded-full hover:bg-red-600 text-xs font-semibold flex items-center"
                                >
                                  <XCircle size={16} className="mr-2" />
                                  TOLAK
                                </button>
                                <button
                                  onClick={handleCloseTicketClick}
                                  className="bg-green-600 text-white px-4 py-2 rounded-full hover:bg-green-700 text-xs font-semibold flex items-center"
                                >
                                  <CheckCircle size={16} className="mr-2" />
                                  TUTUP TIKET
                                </button>
                              </>
                            ) : null}
                          </>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {isAttachmentOpen &&
        editedData.attachmentUrl &&
        createPortal(
          <AttachmentPopup
            attachmentUrl={editedData.attachmentUrl}
            onClose={() => setIsAttachmentOpen(false)}
            isDarkMode={isDarkMode}
          />,
          document.body
        )}
      {isAssetDetailOpen &&
        editedData.asset &&
        createPortal(
          <AssetDetailPopup
            asset={editedData.asset}
            onClose={() => setIsAssetDetailOpen(false)}
            isDarkMode={isDarkMode}
          />,
          document.body
        )}
      {isRenewalDetailOpen &&
        createPortal(
          <RenewalDetailPopup
            data={editedData}
            onClose={() => setIsRenewalDetailOpen(false)}
            isDarkMode={isDarkMode}
          />,
          document.body
        )}
      {showSuccessPopup &&
        createPortal(
          <SuccessPopup
            message={successMessage}
            onClose={handleSuccessClose}
            isDarkMode={isDarkMode}
          />,
          document.body
        )}
    </>
  );
}
