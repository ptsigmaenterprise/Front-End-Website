import React, { useState } from "react";
import axios from "axios";
import { X, AlertCircle, Upload, Loader2, CheckCircle } from "lucide-react";
import { SuccessPopup } from "../seksi-ticket";

const RenewPopup = ({ ticketCode, onClose, onSuccess, isDarkMode = false }) => {
  const [note, setNote] = useState("");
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
    if (!note.trim()) {
      setError("Silakan isi catatan pembaruan terlebih dahulu");
      return;
    }

    if (!file) {
      setError("Silakan unggah bukti pembaruan terlebih dahulu");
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
      formData.append("status_ticket", "Pembaruan");
      formData.append("note_ticket", note.trim());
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
      console.error("Gagal memperbarui tiket:", err);
      setError(err.response?.data?.message || err.message || "Gagal memperbarui tiket");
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
        message="Tiket berhasil diperbarui dan bukti pembaruan telah diunggah."
        onClose={handleSuccessClose}
        isDarkMode={isDarkMode}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className={`rounded-lg shadow-xl w-full max-w-md ${isDarkMode ? "bg-gray-800" : "bg-white"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`px-6 py-4 rounded-t-lg flex justify-between items-center ${isDarkMode ? "bg-indigo-800 text-white" : "bg-indigo-500 text-white"}`}>
          <h3 className="text-xl font-bold">Pembaruan Tiket</h3>
          <button onClick={onClose} className={isDarkMode ? "text-indigo-300 hover:text-white" : "text-indigo-200 hover:text-white"}>
            <X size={24} />
          </button>
        </div>
        <div className={`p-6 rounded-b-lg ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
          <p className={`mb-4 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
            Isi catatan dan unggah bukti pembaruan untuk tiket ini.
          </p>

          {error && (
            <div className={`mb-4 flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${isDarkMode ? "border-red-700 bg-red-900/30 text-red-300" : "border-red-300 bg-red-50 text-red-800"}`}>
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="mb-4">
            <label className={`block text-sm font-medium mb-2 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
              Catatan Pembaruan <span className="text-red-500">*</span>
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              placeholder="Tuliskan catatan pembaruan..."
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${isDarkMode ? "bg-gray-700 border-gray-600 text-gray-200 placeholder-gray-400" : "bg-white border-gray-300 text-gray-900"}`}
            />
          </div>

          <div className="mb-4">
            <label className={`block text-sm font-medium mb-2 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
              Bukti Pembaruan <span className="text-red-500">*</span>
            </label>
            <div className={`border-2 border-dashed rounded-lg p-4 text-center hover:border-indigo-500 transition-colors ${isDarkMode ? "border-gray-600" : "border-gray-300"}`}>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="renewal-attachment-input"
              />
              <label htmlFor="renewal-attachment-input" className="cursor-pointer">
                {preview ? (
                  <img
                    src={preview}
                    alt="Preview"
                    className="max-h-48 mx-auto rounded-lg"
                  />
                ) : (
                  <div className="py-4">
                    <Upload className={`h-10 w-10 mx-auto mb-2 ${isDarkMode ? "text-gray-500" : "text-gray-400"}`} />
                    <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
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
              className={`px-4 py-2 rounded-lg font-medium ${isDarkMode ? "text-gray-300 bg-gray-700 hover:bg-gray-600" : "text-gray-700 bg-gray-100 hover:bg-gray-200"}`}
              disabled={loading}
            >
              Batal
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || !file || !note.trim()}
              className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 ${isDarkMode ? "bg-indigo-700 hover:bg-indigo-600" : "bg-indigo-500 hover:bg-indigo-600"} text-white disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Kirim Pembaruan
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RenewPopup;
