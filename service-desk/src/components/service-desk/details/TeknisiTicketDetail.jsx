import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import { getStatusClass } from "../../../utils/statusColors";
import ResponsePopup from "../../ui/ResponsePopup.jsx";
import {
  Calendar,
  MapPin,
  X,
  AlertCircle,
  Image,
  Hourglass,
  Phone,
  Mail,
  User,
  Archive,
  GitPullRequest,
} from "lucide-react";

import {
  DetailItem,
  TicketNote,
  EscalationPopup,
  CloseTicketPopup,
  RenewPopup,
  RFCPopup,
  AssetDetailPopup,
  AttachmentPopup,
  formatDuration,
} from "./teknisi-ticket";
import { useHideFooter } from "../../../hooks/useHideFooter.js";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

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

export default function TeknisiTicketDetail({
  ticketData,
  onClose,
  errorMessage,
  onTicketUpdated,
  isDarkMode = false,
}) {
  useHideFooter(true);
  const [editedData, setEditedData] = useState(ticketData);
  const [isAttachmentOpen, setIsAttachmentOpen] = useState(false);
  const [isAttachmentTeknisiOpen, setIsAttachmentTeknisiOpen] = useState(false);
  const [isAssetDetailOpen, setIsAssetDetailOpen] = useState(false);
  const [isRenewalDetailOpen, setIsRenewalDetailOpen] = useState(false);
  const [isCloseTicketOpen, setIsCloseTicketOpen] = useState(false);
  const [isRenewPopupOpen, setIsRenewPopupOpen] = useState(false);
  const [isRFCPopupOpen, setIsRFCPopupOpen] = useState(false);
  const [isEscalationOpen, setIsEscalationOpen] = useState(false);
  const [isLoadingAction, setIsLoadingAction] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const normalizedStatus = editedData?.displayStatus?.toUpperCase?.() || "";

  useEffect(() => {
    setEditedData(ticketData);
  }, [ticketData]);

  const handleCloseTicketSuccess = () => {
    onTicketUpdated?.();
    onClose();
  };

  const handleAcceptReopen = async () => {
    setIsLoadingAction(true);
    try {
      const token = localStorage.getItem("jwt_token");
      const endpoint = `${API_BASE_URL}/api/tickets/update/teknisi/${encodeURIComponent(editedData.ticketId)}`;
      
      await axios.put(
        endpoint,
        {
          status_ticket: "Proses",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setSuccessMessage("Tiket berhasil diterima dan status diubah menjadi Proses");
      setShowSuccessPopup(true);
    } catch (error) {
      const message = error.response?.data?.message || error.message || "Gagal menerima tiket";
      setSuccessMessage(message);
      setShowSuccessPopup(true);
    } finally {
      setIsLoadingAction(false);
    }
  };

  const handleRejectReopen = async () => {
    setIsLoadingAction(true);
    try {
      const token = localStorage.getItem("jwt_token");
      const endpoint = `${API_BASE_URL}/api/tickets/update/teknisi/${encodeURIComponent(editedData.ticketId)}`;
      
      await axios.put(
        endpoint,
        {
          status_ticket: "Ditolak",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setSuccessMessage("Tiket berhasil ditolak dan status diubah menjadi Ditolak");
      setShowSuccessPopup(true);
    } catch (error) {
      const message = error.response?.data?.message || error.message || "Gagal menolak tiket";
      setSuccessMessage(message);
      setShowSuccessPopup(true);
    } finally {
      setIsLoadingAction(false);
    }
  };

  const handleSuccessPopupClose = () => {
    setShowSuccessPopup(false);
    onTicketUpdated?.();
    onClose();
  };

  const urgencyOptions = [
    { value: "LOW", label: "Low" },
    { value: "MEDIUM", label: "Medium" },
    { value: "HIGH", label: "High" },
  ];

  return (
    <>
      <div
        className={`rounded-2xl shadow-xl w-full max-w-4xl my-8 mx-auto flex flex-col relative transition-colors duration-300 ${isDarkMode ? "bg-gray-950 text-gray-100" : "bg-gray-100"}`}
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

        <div className={`px-6 py-3 flex flex-wrap gap-4 justify-between items-center transition-colors duration-300 ${isDarkMode ? "bg-gray-900 text-gray-100 border-t border-gray-800" : "bg-white text-gray-700"}`}>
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
            <div className={`mb-4 flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${isDarkMode ? "border-amber-700 bg-amber-900/30 text-amber-300" : "border-amber-300 bg-amber-50 text-amber-800"}`}>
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
                  <div className="flex flex-col gap-1">
                    {editedData.attachmentUrl && (
                      <button
                        onClick={() => setIsAttachmentOpen(true)}
                        className={`inline-flex items-center gap-2 text-sm font-bold hover:underline ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`}
                      >
                        <Image size={18} />
                        <span>Lihat Bukti Laporan</span>
                      </button>
                    )}
                    {editedData.attachmentTeknisiUrl && (
                      <button
                        onClick={() => setIsAttachmentTeknisiOpen(true)}
                        className={`inline-flex items-center gap-2 text-sm font-bold hover:underline ${isDarkMode ? "text-green-400" : "text-green-600"}`}
                      >
                        <Image size={18} />
                        <span>Lihat Bukti Penanganan</span>
                      </button>
                    )}
                  </div>
                  <div className={`flex items-center gap-1 text-sm font-semibold ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`}>
                    <Hourglass size={16} />
                    <span>
                      Estimasi: {formatDuration(editedData.schedule?.expected_at)}
                    </span>
                  </div>
                </div>
              </div>
              <TicketNote 
                note={editedData.note} 
                status={editedData.displayStatus} 
                isDarkMode={isDarkMode}
              />
            </div>

            <div className="-mt-3 md:-mt-6 flex flex-col gap-4">
              <div className={`rounded-lg p-4 space-y-3 flex-1 ${isDarkMode ? "bg-gray-900 text-gray-100 border-2 border-indigo-500/60" : "bg-white text-gray-700 border-2 border-indigo-500"}`}>
                <DetailItem isDarkMode={isDarkMode}
                  label="Urgensi"
                  value={editedData.urgency}
                  options={urgencyOptions}
                  level={editedData.urgency}
                />
                <DetailItem isDarkMode={isDarkMode}
                  label="Dampak"
                  value={editedData.impact}
                  options={urgencyOptions}
                  level={editedData.impact}
                />
                <DetailItem isDarkMode={isDarkMode}
                  label="Prioritas"
                  value={editedData.priority}
                  options={urgencyOptions}
                  level={editedData.priority}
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
                  <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold ${isDarkMode ? "bg-indigo-900/50 text-indigo-300" : "bg-indigo-100 text-indigo-700"}`}>
                    {editedData.technician || "Belum ditugaskan"}
                  </span>
                  <div className="flex items-center gap-2">
                    {normalizedStatus === "BUKA KEMBALI" ? (
                      <>
                        <button
                          onClick={handleAcceptReopen}
                          disabled={isLoadingAction}
                          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isLoadingAction ? "Memproses..." : "Terima Tiket"}
                        </button>
                        <button
                          onClick={handleRejectReopen}
                          disabled={isLoadingAction}
                          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isLoadingAction ? "Memproses..." : "Tolak Tiket"}
                        </button>
                      </>
                    ) : normalizedStatus === "PROSES" ? (
                      <>
                        {editedData.type?.toUpperCase() === "RENEWAL" ? (
                          <button
                            onClick={() => setIsRenewPopupOpen(true)}
                            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full text-xs font-semibold"
                          >
                            RENEW
                          </button>
                        ) : editedData.type?.toUpperCase() === "STAFFING" || editedData.displayType === "Kepegawaian" ? (
                          <button 
                            onClick={() => setIsRFCPopupOpen(true)}
                            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-full text-xs font-semibold flex items-center"
                          >
                            <GitPullRequest size={16} className="mr-2" />
                            RFC
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => setIsRFCPopupOpen(true)}
                              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-full text-xs font-semibold flex items-center"
                            >
                              <GitPullRequest size={16} className="mr-2" />
                              RFC
                            </button>
                            <button
                              onClick={() => setIsEscalationOpen(true)}
                              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-full text-xs font-semibold"
                            >
                              Alihkan
                            </button>
                            <button
                              onClick={() => setIsCloseTicketOpen(true)}
                              className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-full text-xs font-semibold"
                            >
                              TUTUP TIKET
                            </button>
                          </>
                        )}
                      </>
                    ) : normalizedStatus === "ESKALASI" ? (
                      <button
                        onClick={() => setIsCloseTicketOpen(true)}
                        className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-full text-xs font-semibold"
                      >
                        TUTUP TIKET
                      </button>
                    ) : null}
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
          />,
          document.body
        )}

      {isAssetDetailOpen &&
        editedData.asset &&
        createPortal(
          <AssetDetailPopup
            asset={editedData.asset}
            onClose={() => setIsAssetDetailOpen(false)}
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

      {isAttachmentTeknisiOpen &&
        editedData.attachmentTeknisiUrl &&
        createPortal(
          <AttachmentPopup
            attachmentUrl={editedData.attachmentTeknisiUrl}
            title="Bukti Penanganan"
            onClose={() => setIsAttachmentTeknisiOpen(false)}
          />,
          document.body
        )}

      {isCloseTicketOpen &&
        createPortal(
          <CloseTicketPopup
            ticketCode={editedData.ticketId}
            onClose={() => setIsCloseTicketOpen(false)}
            onSuccess={handleCloseTicketSuccess}
          />,
          document.body
        )}

      {isRenewPopupOpen &&
        createPortal(
          <RenewPopup
            ticketCode={editedData.ticketId}
            onClose={() => setIsRenewPopupOpen(false)}
            onSuccess={handleCloseTicketSuccess}
            isDarkMode={isDarkMode}
          />,
          document.body
        )}

      {isRFCPopupOpen &&
        createPortal(
          <RFCPopup
            ticketCode={editedData.ticketId}
            onClose={() => setIsRFCPopupOpen(false)}
            onSuccess={handleCloseTicketSuccess}
            isDarkMode={isDarkMode}
          />,
          document.body
        )}

      {isEscalationOpen &&
        createPortal(
          <EscalationPopup
            ticketCode={editedData.ticketId}
            onClose={() => setIsEscalationOpen(false)}
            onSuccess={handleCloseTicketSuccess}
          />,
          document.body
        )}

      {showSuccessPopup && (
        <ResponsePopup
          type="success"
          title={successMessage.includes("Gagal") || successMessage.includes("Error") ? "Info" : "Berhasil"}
          message={successMessage}
          onClose={handleSuccessPopupClose}
          isDarkMode={isDarkMode}
        />
      )}
    </>
  );
}
