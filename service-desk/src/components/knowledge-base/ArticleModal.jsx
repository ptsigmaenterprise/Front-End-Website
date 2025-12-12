import React from "react";
import { createPortal } from "react-dom";
import {
  X,
  Upload,
  Edit2,
  ChevronDown,
  CheckCircle,
  MessageSquareWarning,
} from "lucide-react";
import { getStatusClass } from "../../utils/statusColors.js";
import RichTextEditor from "../ui/RichTextEditor.jsx";
import { useHideFooter } from "../../hooks/useHideFooter.js";

const CATEGORY_OPTIONS = [
  { value: "Aplikasi & Hak Akses", label: "Aplikasi & Hak Akses" },
  { value: "Server, VM & Database", label: "Server, VM & Database" },
  { value: "Jaringan & Internet", label: "Jaringan & Internet" },
  { value: "Perangkat Komputer", label: "Perangkat Komputer" },
  { value: "Printer & Scanner", label: "Printer & Scanner" },
  { value: "Email Dinas", label: "Email Dinas" },
  { value: "Keamanan & Malware", label: "Keamanan & Malware" },
  { value: "Sarana & Fasilitas Kantor", label: "Sarana & Fasilitas Kantor" },
  {
    value: "Perangkat Teknis & Multimedia",
    label: "Perangkat Teknis & Multimedia",
  },
  { value: "Kendaraan Dinas", label: "Kendaraan Dinas" },
];

const getInitialFormState = (article) => ({
  title: article?.title ?? "",
  category: article?.category ?? "",
  author: article?.author ?? "",
  status: article?.status ?? "Ditinjau",
  content: article?.content ?? "",
  attachmentName: article?.attachmentName ?? "",
});

const Spinner = () => (
  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
);

export default function ArticleModal({
  open,
  mode,
  article,
  layout,
  isSaving,
  isLoadingDetail = false,
  onClose,
  onSave,
  onValidate,
  onSwitchToEdit,
  onRequestRevision = () => {},
  isDarkMode = false,
}) {
  const isAdd = mode === "add";
  const [isEditing, setIsEditing] = React.useState(mode === "edit");
  const isView = mode === "view" && !isEditing;

  const [formData, setFormData] = React.useState(getInitialFormState(article));
  const [attachmentName, setAttachmentName] = React.useState(
    article?.attachmentName ?? ""
  );
  const [isRevisionDialogOpen, setIsRevisionDialogOpen] = React.useState(false);
  const [revisionNoteInput, setRevisionNoteInput] = React.useState("");
  const [revisionError, setRevisionError] = React.useState("");

  React.useEffect(() => {
    if (open) {
      const initialState = getInitialFormState(article);
      setFormData(initialState);
      setAttachmentName(initialState.attachmentName);
      setRevisionNoteInput("");
      setRevisionError("");
      setIsRevisionDialogOpen(false);
    }
  }, [article, open]);

  React.useEffect(() => {
    setIsEditing(mode === "edit");
  }, [mode, open]);

  useHideFooter(open);

  const handleModalClose = (event) => {
    if (isSaving) return;
    event?.stopPropagation?.();
    onClose?.(event);
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      handleModalClose(event);
    }
  };

  const handleEditClick = (event) => {
    event.preventDefault();
    onSwitchToEdit();
  };

  const handleValidateClick = (event) => {
    event.preventDefault();
    onValidate(article);
  };

  const handleOpenRevisionDialog = () => {
    setRevisionNoteInput("");
    setRevisionError("");
    setIsRevisionDialogOpen(true);
  };

  const handleCloseRevisionDialog = () => {
    if (isSaving) return;
    setIsRevisionDialogOpen(false);
    setRevisionError("");
  };

  const handleSubmitRevisionRequest = () => {
    if (!revisionNoteInput.trim()) {
      setRevisionError("Catatan revisi wajib diisi.");
      return;
    }
    onRequestRevision(article, revisionNoteInput.trim());
    setRevisionNoteInput("");
    setRevisionError("");
    setIsRevisionDialogOpen(false);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleContentChange = (html) => {
    setFormData((prev) => ({ ...prev, content: html }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setAttachmentName(file.name);
    }
  };

  const handleRemoveAttachment = () => {
    setAttachmentName("");
  };

  const renderRevisionNoteSection = () => {
    const rawNote = article?.revisionNote ?? article?.revision_note ?? "";
    const note = typeof rawNote === "string" ? rawNote.trim() : "";
    if (!note) {
      return null;
    }

    const statusLower = (formData.status || "").toLowerCase();
    const isResolved = statusLower === "revision" || statusLower === "publish";
    const baseFieldClass =
      "mt-1 w-full rounded-md border px-3 py-2 text-sm font-medium leading-relaxed";
    const highlightClass = isResolved
      ? isDarkMode
        ? "border-emerald-500 bg-emerald-900/40 text-emerald-100"
        : "border-emerald-400 bg-emerald-50 text-emerald-900"
      : isDarkMode
      ? "border-amber-500 bg-amber-900/40 text-amber-100"
      : "border-amber-400 bg-amber-50 text-amber-900";

    return (
      <div className="space-y-2">
        <label
          className={`block text-sm font-semibold ${
            isDarkMode ? "text-indigo-200" : "text-gray-600"
          }`}
        >
          Catatan Revisi
        </label>
        <div className={`${baseFieldClass} ${highlightClass}`}>
          <div className="flex items-start gap-2">
            <MessageSquareWarning className="h-4 w-4 flex-shrink-0 mt-0.5" />
            <p className="whitespace-pre-wrap break-words flex-1">{note}</p>
          </div>
        </div>
      </div>
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isView || isSaving) return;

    const payload = {
      ...article,
      ...formData,
      attachmentName,
    };
    onSave(payload);
  };

  const renderAttachmentSection = () => {
    if (!attachmentName) return null;
    return (
      <div
        className={`flex items-center justify-between rounded border px-3 py-2 text-sm ${
          isDarkMode
            ? "border-indigo-700 bg-indigo-900/30 text-indigo-300"
            : "border-indigo-200 bg-indigo-50 text-indigo-700"
        }`}
      >
        <span className="truncate">{attachmentName}</span>
        {!isView && (
          <button
            type="button"
            className="font-semibold text-red-500"
            onClick={handleRemoveAttachment}
            disabled={isSaving}
          >
            Hapus
          </button>
        )}
      </div>
    );
  };

  const renderFooterButtons = () => {
    if (isView) {
      if (layout === "bidang") {
        if (formData.status === "Publish") {
          return (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-md bg-indigo-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-600"
                onClick={handleEditClick}
                disabled={isSaving}
              >
                <Edit2 className="h-4 w-4" />
                Edit
              </button>
            </div>
          );
        }
        return (
          <div className="flex gap-3 flex-nowrap">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-green-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-600 disabled:bg-green-300"
              onClick={handleValidateClick}
              disabled={isSaving}
            >
              {isSaving ? <Spinner /> : <CheckCircle className="h-4 w-4" />}
              {isSaving ? "Memvalidasi..." : "Validasi"}
            </button>
            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-yellow-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-yellow-600 disabled:bg-yellow-300"
              onClick={handleOpenRevisionDialog}
              disabled={isSaving}
            >
              <MessageSquareWarning className="h-4 w-4" />
              Minta Revisi
            </button>
          </div>
        );
      }
      return (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-md bg-indigo-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-600"
            onClick={handleEditClick}
            disabled={isSaving}
          >
            <Edit2 className="h-4 w-4" />
            Edit
          </button>
        </div>
      );
    }
    return (
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          className="inline-flex w-28 justify-center rounded-md bg-indigo-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-600 disabled:bg-indigo-300"
          disabled={isSaving}
        >
          {isSaving ? <Spinner /> : "Simpan"}
        </button>
      </div>
    );
  };

  if (!open) {
    return null;
  }

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-50 flex items-start justify-center backdrop-blur-sm p-4 overflow-y-auto"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.4)" }}
        onClick={handleBackdropClick}
      >
        <div
          className={`relative mx-auto my-8 w-full max-w-3xl rounded-lg shadow-2xl ${
            isDarkMode ? "bg-gray-900" : "bg-white"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {isLoadingDetail && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/40 text-white rounded-lg">
              <Spinner />
              <span className="mt-2 text-sm font-semibold">
                Memuat detail artikel...
              </span>
            </div>
          )}

          <div className="flex items-center justify-between bg-indigo-500 px-6 py-4 rounded-t-lg">
            <div>
              <h2 className="text-2xl font-semibold text-white">
                {isAdd ? "Tambah Artikel" : "Detil Artikel"}
              </h2>
              <p className="text-sm text-indigo-200">
                {isAdd
                  ? "Lengkapi formulir berikut untuk menambahkan artikel baru."
                  : "Tinjau atau perbarui informasi artikel."}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {!isAdd && (
                <span className={getStatusClass(formData.status, "solid")}>
                  {formData.status}
                </span>
              )}
              <button
                type="button"
                className="rounded-full p-2 text-indigo-200 transition-colors hover:text-white"
                onClick={handleModalClose}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className={`${isDarkMode ? "bg-gray-800" : ""}`}>
            <form onSubmit={handleSubmit} className="space-y-4 px-6 py-6">
              {renderRevisionNoteSection()}

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label
                    className={`block text-sm font-semibold ${
                      isDarkMode ? "text-indigo-300" : "text-gray-600"
                    }`}
                  >
                    Judul Artikel
                  </label>
                  <input
                    type="text"
                    name="title"
                    className={`mt-1 w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      isDarkMode
                        ? "bg-gray-700 border-indigo-700 text-white placeholder-gray-400 disabled:bg-gray-600"
                        : "border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
                    }`}
                    value={formData.title}
                    onChange={handleInputChange}
                    disabled={isView || isSaving}
                    required
                  />
                </div>

                <div>
                  <label
                    className={`block text-sm font-semibold ${
                      isDarkMode ? "text-indigo-300" : "text-gray-600"
                    }`}
                  >
                    Kategori
                  </label>
                  <div className="relative mt-1">
                    <select
                      name="category"
                      className={`w-full appearance-none rounded-md border px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        isDarkMode
                          ? "bg-gray-700 border-indigo-700 text-white disabled:bg-gray-600"
                          : "bg-white border-indigo-500 disabled:bg-gray-100"
                      }`}
                      value={formData.category}
                      onChange={handleInputChange}
                      disabled={isView || isSaving}
                      required
                    >
                      <option value="" disabled>
                        Pilih kategori
                      </option>
                      {CATEGORY_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-500" />
                  </div>
                </div>

                <div>
                  <label
                    className={`block text-sm font-semibold ${
                      isDarkMode ? "text-indigo-300" : "text-gray-600"
                    }`}
                  >
                    Pembuat
                  </label>
                  <input
                    type="text"
                    name="author"
                    className={`mt-1 w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      isDarkMode
                        ? "bg-gray-700 border-indigo-700 text-white placeholder-gray-400 disabled:bg-gray-600"
                        : "border-indigo-500 disabled:bg-gray-100"
                    }`}
                    value={formData.author}
                    onChange={handleInputChange}
                    disabled
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  className={`block text-sm font-semibold ${
                    isDarkMode ? "text-indigo-300" : "text-gray-600"
                  }`}
                >
                  Isi Artikel
                </label>
                <RichTextEditor
                  value={formData.content}
                  onChange={handleContentChange}
                  disabled={isView || isSaving}
                  isDarkMode={isDarkMode}
                  placeholder="Anda bisa mengetik konten artikel secara langsung di sini..."
                />
              </div>

              <div className="space-y-2">
                <label
                  className={`block text-sm font-semibold ${
                    isDarkMode ? "text-indigo-300" : "text-gray-600"
                  }`}
                >
                  Upload Gambar (JPG, PNG, GIF)
                </label>
                <div className="flex flex-col gap-3">
                  <label
                    className={`flex items-center justify-center gap-2 rounded-lg border-2 border-dashed cursor-pointer px-4 py-3 text-sm ${
                      isDarkMode
                        ? isView || isSaving
                          ? "border-gray-700 text-gray-500 cursor-not-allowed bg-gray-700"
                          : "border-indigo-700 text-gray-300 hover:bg-gray-700"
                        : isView || isSaving
                        ? "border-gray-200 text-gray-600 cursor-not-allowed bg-gray-50"
                        : "border-indigo-300 text-gray-600 hover:bg-indigo-50"
                    }`}
                  >
                    <Upload className="h-4 w-4" />
                    <span>
                      {isView
                        ? "Tidak dapat mengunggah saat mode lihat"
                        : "Pilih gambar untuk dilampirkan"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/jpg"
                      className="hidden"
                      onChange={handleFileChange}
                      disabled={isView || isSaving}
                    />
                  </label>
                  {renderAttachmentSection()}
                </div>
              </div>

              <div
                className={`flex items-center justify-end gap-3 border-t pt-4 ${
                  isDarkMode ? "border-gray-700" : "border-gray-100"
                }`}
              >
                {!(
                  layout === "bidang" &&
                  formData.status === "Publish" &&
                  isView
                ) && (
                  <button
                    type="button"
                    className={`rounded-md px-4 py-2 text-sm font-semibold ${
                      isDarkMode
                        ? "text-gray-300 hover:bg-gray-700 disabled:text-gray-500"
                        : "text-gray-600 hover:bg-gray-100 disabled:text-gray-400"
                    }`}
                    onClick={handleModalClose}
                    disabled={isSaving}
                  >
                    {isView ? "Tutup" : "Batal"}
                  </button>
                )}
                {renderFooterButtons()}
              </div>
            </form>
          </div>
        </div>
      </div>

      {isRevisionDialogOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4">
          <div
            className={`w-full max-w-md rounded-lg p-6 ${
              isDarkMode
                ? "bg-gray-900 text-gray-100"
                : "bg-white text-gray-900"
            }`}
          >
            <h3 className="text-xl font-semibold mb-2">Catatan Revisi</h3>
            <p className="text-sm mb-4">
              Tulis catatan yang harus diperbaiki oleh penulis artikel ini.
            </p>
            <textarea
              className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                isDarkMode
                  ? "bg-gray-800 border-gray-700 text-gray-100"
                  : "border-gray-300"
              }`}
              rows={4}
              value={revisionNoteInput}
              onChange={(event) => {
                setRevisionNoteInput(event.target.value);
                if (revisionError) setRevisionError("");
              }}
              placeholder="Masukkan catatan revisi..."
              disabled={isSaving}
            />
            {revisionError && (
              <p className="mt-2 text-sm text-red-500">{revisionError}</p>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                className={`rounded-md px-4 py-2 text-sm font-semibold ${
                  isDarkMode
                    ? "text-gray-300 hover:bg-gray-800"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
                onClick={handleCloseRevisionDialog}
                disabled={isSaving}
              >
                Batal
              </button>
              <button
                type="button"
                className="rounded-md bg-yellow-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-yellow-600 disabled:bg-yellow-300"
                onClick={handleSubmitRevisionRequest}
                disabled={isSaving}
              >
                Kirim Catatan
              </button>
            </div>
          </div>
        </div>
      )}
    </>,
    document.body
  );
}
