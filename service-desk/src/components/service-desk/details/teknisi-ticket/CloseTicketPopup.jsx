import React, { useState } from "react";
import axios from "axios";
import { X, AlertCircle, Upload, Loader2, CheckCircle } from "lucide-react";
import { SuccessPopup } from "../seksi-ticket";

const CloseTicketPopup = ({ ticketCode, onClose, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setError(null);
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      setError("Silakan unggah bukti penanganan terlebih dahulu");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("jwt_token");
      if (!token) {
        throw new Error("Token otentikasi tidak ditemukan");
      }

      const formData = new FormData();
      formData.append("status_ticket", "Selesai");
      formData.append("attachment_teknisi", file);

      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/api/tickets/update/teknisi/${ticketCode}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setShowSuccess(true);
    } catch (err) {
      console.error("Gagal menutup tiket:", err);
      setError(err.response?.data?.message || err.message || "Gagal menutup tiket");
    } finally {
      setLoading(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    onSuccess?.();
    onClose();
  };

  if (showSuccess) {
    return (
      <SuccessPopup
        message="Tiket berhasil ditutup dan bukti penanganan telah diunggah."
        onClose={handleSuccessClose}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 bg-[rgba(0,0,0,0.6)] backdrop-blur-sm z-[60] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-indigo-500 px-6 py-4 text-white rounded-t-lg flex justify-between items-center">
          <h3 className="text-xl font-bold">Tutup Tiket</h3>
          <button onClick={onClose} className="text-indigo-200 hover:text-white">
            <X size={24} />
          </button>
        </div>
        <div className="p-6 bg-white rounded-b-lg">
          <p className="text-gray-700 mb-4">
            Unggah bukti penanganan untuk menutup tiket ini.
          </p>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bukti Penanganan
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-indigo-500 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="attachment-input"
              />
              <label htmlFor="attachment-input" className="cursor-pointer">
                {preview ? (
                  <img
                    src={preview}
                    alt="Preview"
                    className="max-h-48 mx-auto rounded-lg"
                  />
                ) : (
                  <div className="py-4">
                    <Upload className="h-10 w-10 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">
                      Klik untuk mengunggah gambar
                    </p>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium"
              disabled={loading}
            >
              Batal
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || !file}
              className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Tutup Tiket
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CloseTicketPopup;
