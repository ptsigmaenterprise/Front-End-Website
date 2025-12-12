import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { getStatusClass } from "../../../utils/statusColors";
import { useHideFooter } from "../../../hooks/useHideFooter.js";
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
} from "lucide-react";

import { AssetDetailPopup } from "./seksi-ticket";

const isRejectedStatus = (status) => {
  if (!status) return false;
  const normalized = status.toString().toLowerCase();
  return normalized === "ditolak" || normalized === "rejected";
};

const AttachmentPopup = ({ attachmentUrl, onClose }) => (
  <div
    className="fixed inset-0 bg-[rgba(0,0,0,0.6)] backdrop-blur-sm z-[60] flex items-center justify-center p-4"
    onClick={onClose}
  >
    <div
      className="bg-white rounded-lg shadow-xl w-full max-w-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="bg-indigo-500 px-6 py-4 text-white rounded-t-lg flex justify-between items-center">
        <h3 className="text-xl font-bold">Bukti Laporan</h3>
        <button onClick={onClose} className="text-indigo-200 hover:text-white">
          <X size={24} />
        </button>
      </div>
      <div className="p-4 bg-white rounded-b-lg">
        <img
          src={attachmentUrl}
          alt="Bukti Laporan"
          className="w-full h-auto object-contain max-h-[70vh]"
        />
      </div>
    </div>
  </div>
);

const DetailItem = ({
  label,
  value,
  options,
  level,
}) => {
  const displayValue =
    options.find((option) => option.value === value)?.label || value;

  const getLevelColor = (indicator) => {
    switch (indicator?.toUpperCase()) {
      case "CRITICAL":
        return "bg-purple-600";
      case "HIGH":
        return "bg-red-500";
      case "MEDIUM":
        return "bg-yellow-500";
      case "LOW":
        return "bg-green-500";
      default:
        return "bg-gray-400";
    }
  };

  const colorClass = getLevelColor(level || value);

  return (
    <div>
        <div className="flex justify-between items-center">
          <span className="bg-indigo-500 text-white text-sm font-bold px-2 py-1 rounded-l-full rounded-r-none w-32 text-center mr-3">
            {label}
          </span>
          <span
            className={`text-sm font-bold text-white rounded-full w-32 inline-block text-center px-2 py-1 ${colorClass}`}
          >
            {displayValue || "N/A"}
          </span>
        </div>
    </div>
  );
};

const RenewalDetailPopup = ({ data, onClose, isDarkMode }) => (
  <div
    className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
    onClick={onClose}
  >
    <div
      className={`rounded-lg shadow-xl w-full max-w-lg ${isDarkMode ? "bg-gray-800" : "bg-white"}`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className={`px-6 py-4 rounded-t-lg flex justify-between items-center ${isDarkMode ? "bg-indigo-800 text-white" : "bg-indigo-500 text-white"}`}>
        <h3 className="text-xl font-bold">Detail Pembaruan</h3>
        <button onClick={onClose} className={isDarkMode ? "text-indigo-300 hover:text-white" : "text-indigo-200 hover:text-white"}>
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

export default function ViewOnlyTicketDetail({ ticketData, onClose, errorMessage, isDarkMode = false }) {
  useHideFooter(true);
  const [editedData, setEditedData] = useState(ticketData);
  const [isAssetDetailOpen, setIsAssetDetailOpen] = useState(false);
  const [isRenewalDetailOpen, setIsRenewalDetailOpen] = useState(false);
  const [isAttachmentOpen, setIsAttachmentOpen] = useState(false);
  const isTicketRejected = isRejectedStatus(
    editedData?.displayStatus || editedData?.status
  );

  useEffect(() => {
    setEditedData(ticketData);
  }, [ticketData]);

  const urgencyOptions = [
    { value: "LOW", label: "Low" },
    { value: "MEDIUM", label: "Medium" },
    { value: "HIGH", label: "High" },
  ];

  const containerClass = isDarkMode
    ? "bg-gray-950 text-gray-100"
    : "bg-gray-100 text-gray-900";
  const panelClass = isDarkMode
    ? "bg-gray-900 text-gray-100"
    : "bg-white text-gray-700";
  const borderedPanelClass = isDarkMode
    ? "bg-gray-900 text-gray-100 border-2 border-indigo-500/60"
    : "bg-white text-gray-700 border-2 border-indigo-500";
  const secondaryTextClass = isDarkMode ? "text-gray-300" : "text-gray-700";
  const mutedBadgeClass = isDarkMode
    ? "bg-gray-900 ring-2 ring-inset ring-indigo-400 text-indigo-100"
    : "bg-white ring-2 ring-inset ring-indigo-500 text-indigo-500";
  const cardBorderClass = isDarkMode ? "border-t border-gray-800" : "";
  const noteContainerClass = isTicketRejected
    ? isDarkMode
      ? "bg-red-900/30 border-red-500/60"
      : "bg-red-50 border-red-400"
    : isDarkMode
      ? "bg-indigo-900/30 border-indigo-500/60"
      : "bg-indigo-50 border-indigo-400";
  const noteTitleClass = isTicketRejected
    ? isDarkMode
      ? "text-red-200"
      : "text-red-800"
    : isDarkMode
      ? "text-indigo-200"
      : "text-indigo-800";
  const noteTextClass = isTicketRejected
    ? isDarkMode
      ? "text-red-100"
      : "text-red-700"
    : isDarkMode
      ? "text-indigo-100"
      : "text-indigo-700";

  return (
    <>
      <div
        className={`${containerClass} rounded-2xl shadow-xl w-full max-w-4xl my-8 mx-auto flex flex-col`}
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

        <div
          className={`${panelClass} ${cardBorderClass} px-6 py-3 flex flex-wrap gap-4 justify-between items-center`}
        >
          <h3 className="text-2xl font-extrabold text-indigo-500">
            {editedData.name}
          </h3>
          <span
            className={`text-sm font-semibold px-4 py-1 rounded-full ${
              isDarkMode ? "bg-gray-800 text-gray-100" : "bg-gray-200 text-gray-700"
            }`}
          >
            Id Tiket: {editedData.ticketId || "-"}
          </span>
        </div>

        <div
          className={`${
            isDarkMode ? "bg-indigo-600" : "bg-indigo-500"
          } flex flex-wrap md:flex-nowrap items-stretch text-sm`}
        >
          <div className="p-3 flex-1 flex items-center justify-center truncate text-white">
            <Phone size={16} className="mr-2 flex-shrink-0" />
            {editedData.phone}
          </div>
          <div className="p-3 flex-1 flex items-center justify-center border-l border-indigo-400 truncate text-white">
            <Mail size={16} className="mr-2 flex-shrink-0" />
            {editedData.email}
          </div>
          <div className="p-3 flex-1 flex items-center justify-center border-l border-indigo-400 truncate text-white">
            <MapPin size={16} className="mr-2 flex-shrink-0" />
            <span className="truncate">{editedData.address}</span>
          </div>
          <div className={`p-2 flex items-center ${isDarkMode ? "border-l border-indigo-500" : "border-l border-indigo-400"}`}>
            <span className={getStatusClass(editedData.status, isDarkMode ? "dark" : "light")}>
              {editedData.displayStatus?.toUpperCase?.() ||
                editedData.displayStatus}
            </span>
          </div>
        </div>

        <div className="p-6">
          {errorMessage && (
            <div className="mb-4 flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-4 md:items-stretch md:grid-rows-[auto_minmax(0,1fr)]">
            <div className="md:col-span-3 -mt-4 md:-mt-8">
              <div className="bg-transparent rounded-lg py-4 flex items-center">
                <span className="bg-indigo-500 text-white text-sm font-bold px-2 py-1 rounded-l-full rounded-r-none w-32 text-center inline-block">
                  Kategori
                </span>
                <span
                  className={`${mutedBadgeClass} text-sm font-bold px-4 py-1 rounded-r-full rounded-l-none flex-1`}
                >
                  {editedData.category || "N/A"}
                </span>
              </div>
            </div>

            <div className="md:col-span-2 -mt-3 md:-mt-6">
              <div className={`${borderedPanelClass} rounded-lg px-6 pt-2 pb-6 relative min-h-[200px] mb-2`}>
                <p className={secondaryTextClass}>{editedData.description}</p>
                <div className="absolute bottom-2 left-6 right-6 flex justify-between items-center">
                  {editedData.attachmentUrl && (
                    <button
                      onClick={() => setIsAttachmentOpen(true)}
                      className="inline-flex items-center gap-2 text-sm font-bold text-indigo-500 hover:underline"
                    >
                      <Image size={18} />
                      <span>Lihat Bukti Laporan</span>
                    </button>
                  )}
                  <div className="flex items-center gap-1 text-indigo-500 text-sm font-semibold">
                    <Hourglass size={16} />
                    <span>Estimasi: -</span>
                  </div>
                </div>
              </div>
              <div className={`${noteContainerClass} border-2 rounded-lg px-4 py-3`}>
                <h4 className={`text-sm font-bold mb-2 text-center ${noteTitleClass}`}>
                  Catatan Tiket
                </h4>
                <p className={`text-xs text-center ${noteTextClass}`}>{editedData.note || "-"}</p>
              </div>
            </div>

            <div className="-mt-3 md:-mt-6">
              <div className={`${borderedPanelClass} rounded-lg p-4 space-y-3 mb-4`}>
                <DetailItem
                  label="Urgensi"
                  value={editedData.urgency}
                  options={urgencyOptions}
                  level={editedData.urgency}
                />
                <DetailItem
                  label="Dampak"
                  value={editedData.impact}
                  options={urgencyOptions}
                  level={editedData.impact}
                />
                <DetailItem
                  label="Prioritas"
                  value={editedData.priority}
                  options={urgencyOptions}
                  level={editedData.priority}
                />
              </div>

              {editedData.type?.toUpperCase() === "STAFFING" || editedData.displayType === "Kepegawaian" ? (
                <div className={`${borderedPanelClass} rounded-lg p-4`}>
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
                <div className={`${borderedPanelClass} rounded-lg p-4`}>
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
                <div className={`${borderedPanelClass} rounded-lg p-4`}>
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
              <div className={`${borderedPanelClass} rounded-lg p-4`}>
                <div className="flex justify-between items-center mb-3">
                  <span className="bg-indigo-500 text-white text-sm font-bold px-4 py-1 rounded-full">
                    Teknisi
                  </span>
                </div>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <span
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold ${
                      isDarkMode
                        ? "bg-indigo-900 text-indigo-100"
                        : "bg-indigo-100 text-indigo-700"
                    }`}
                  >
                    {editedData.technician || "Belum ditugaskan"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {isAttachmentOpen && editedData.attachmentUrl && createPortal(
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
    </>
  );
}
