import React, { useState } from "react";
import axios from "axios";
import { X, AlertCircle, Loader2 } from "lucide-react";
import { SuccessPopup } from "../seksi-ticket";

const EscalationPopup = ({ ticketCode, onClose, onSuccess }) => {
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!note.trim()) {
      setError("Silakan isi catatan pengalihan terlebih dahulu");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("jwt_token");
      if (!token) {
        throw new Error("Token otentikasi tidak ditemukan");
      }

      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/api/tickets/update/teknisi/${ticketCode}`,
        {
          status_ticket: "Ditinjau",
          note_ticket: note,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setShowSuccess(true);
    } catch (err) {
      console.error("Gagal mengalihkan tiket:", err);
      setError(err.response?.data?.message || err.message || "Gagal mengalihkan tiket");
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
        message="Permintaan pengalihan berhasil dikirim untuk ditinjau."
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
        <div className="bg-orange-500 px-6 py-4 text-white rounded-t-lg flex justify-between items-center">
          <h3 className="text-xl font-bold">Alihkan Tiket</h3>
          <button onClick={onClose} className="text-orange-200 hover:text-white">
            <X size={24} />
          </button>
        </div>
        <div className="p-6 bg-white rounded-b-lg">
          <p className="text-gray-700 mb-4">
            Masukkan catatan untuk mengalihkan tiket ini.
          </p>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Catatan Pengalihan <span className="text-red-500">*</span>
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Jelaskan alasan pengalihan tiket..."
              className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none resize-none"
              rows={4}
            />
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
              disabled={loading || !note.trim()}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                "Alihkan Tiket"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EscalationPopup;
