import React from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { MapPin, Calendar, Paperclip, X } from "lucide-react";
import FormSelectField from "./FormSelectField.jsx";
import ResponsePopup from "../ui/ResponsePopup.jsx";
import ConfirmationPopup from "../ui/ConfirmationPopup.jsx";
import useCurrentLocation from "../../hooks/useCurrentLocation.js";

const INCIDENT_CREATE_ENDPOINT =
  "https://back-end-manpro.vercel.app/incidents/create";

const TEXT_FIELDS = [
  { name: "name", type: "text", placeholder: "Nama *" },
  { name: "email", type: "email", placeholder: "Email *" },
  { name: "phone", type: "text", placeholder: "Nomor Hp *" },
  { name: "title", type: "text", placeholder: "Judul Pengaduan *" },
];

const CATEGORY_OPTIONS = [
  {
    value: "Gangguan Layanan (Service Interruption)",
    label: "Gangguan Layanan (Service Interruption)",
  },
  {
    value: "Kinerja Layanan Lambat (Performance Degradation)",
    label: "Kinerja Layanan Lambat (Performance Degradation)",
  },
  {
    value: "Tidak Dapat Mengakses Aplikasi / Sistem",
    label: "Tidak Dapat Mengakses Aplikasi / Sistem",
  },
  {
    value: "Perangkat Keras Rusak / Tidak Berfungsi",
    label: "Perangkat Keras Rusak / Tidak Berfungsi",
  },
  {
    value: "Perangkat Jaringan Bermasalah",
    label: "Perangkat Jaringan Bermasalah",
  },
  {
    value: "Printer / Scanner Tidak Berfungsi",
    label: "Printer / Scanner Tidak Berfungsi",
  },
  {
    value: "Kesalahan Akun / Lupa Password / Akses Ditolak",
    label: "Kesalahan Akun / Lupa Password / Akses Ditolak",
  },
  {
    value: "Email Tidak Berfungsi / Gagal Mengirim / Menerima",
    label: "Email Tidak Berfungsi / Gagal Mengirim / Menerima",
  },
  {
    value: "Ancaman Keamanan / Malware / Virus",
    label: "Ancaman Keamanan / Malware / Virus",
  },
  {
    value: "Server / Database Down / Tidak Terhubung",
    label: "Server / Database Down / Tidak Terhubung",
  },
  {
    value: "Kerusakan Furnitur / Sarana Kantor",
    label: "Kerusakan Furnitur / Sarana Kantor",
  },
  {
    value: "Kendaraan Dinas Tidak Dapat Digunakan / Perlu Servis",
    label: "Kendaraan Dinas Tidak Dapat Digunakan / Perlu Servis",
  },
  {
    value: "Peralatan Teknis Tidak Berfungsi / Rusak",
    label: "Peralatan Teknis Tidak Berfungsi / Rusak",
  },
  { value: "Lainnya", label: "Lainnya" },
];

const PRIORITY_OPTIONS = [
  { value: "Low", label: "Rendah" },
  { value: "Medium", label: "Sedang" },
  { value: "High", label: "Tinggi" },
];

const DEPARTMENT_OPTIONS = [
  {
    value: "Dinas Pemuda dan Olahraga",
    label: "Dinas Pemuda dan Olahraga",
  },
  {
    value: "Dinas Komunikasi dan Informatika",
    label: "Dinas Komunikasi dan Informatika",
  },
];

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const initialFormValues = {
  name: "",
  email: "",
  phone: "",
  title: "",
  departmentId: "",
  departmentName: "",
  kategori: "",
  prioritas: "",
  assetId: "",
  assetName: "",
  description: "",
  location: "",
  date: new Date().toISOString().split("T")[0],
  attachment: null,
};

export default function MasyarakatComplaintForm({ isDarkMode = false }) {
  const [formValues, setFormValues] = React.useState(initialFormValues);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [showPopup, setShowPopup] = React.useState(false);
  const [popupData, setPopupData] = React.useState({});
  const [showConfirmation, setShowConfirmation] = React.useState(false);
  const [assetOptions, setAssetOptions] = React.useState([]);
  const [isLoadingAssets, setIsLoadingAssets] = React.useState(false);
  const { locationText, isLocating, locationError, requestLocation } =
    useCurrentLocation();

  const departmentSelectOptions = React.useMemo(
    () =>
      DEPARTMENT_OPTIONS.map((dept) => ({
        value: dept.value,
        label: dept.label,
      })),
    []
  );

  React.useEffect(() => {
    if (!formValues.departmentId || !formValues.kategori) {
      setAssetOptions([]);
      return;
    }

    const fetchAssets = async () => {
      setIsLoadingAssets(true);
      try {
        const params = new URLSearchParams();
        params.append("type", "incident");
        params.append("department", formValues.departmentId);
        params.append("category_incident", formValues.kategori);

        const response = await axios.get(
          `${API_BASE_URL}/assets/by-category?${params.toString()}`
        );
        const payload = response.data?.data ?? response.data ?? [];
        const assets = Array.isArray(payload)
          ? payload
          : Array.isArray(payload.assets)
            ? payload.assets
            : [];

        if (!Array.isArray(assets)) {
          console.warn("Unexpected assets payload for masyarakat form:", payload);
          setAssetOptions([]);
        } else {
          setAssetOptions(
            assets.map((asset) => ({
              value: asset.id || asset.asset_id,
              label: asset.name || asset.asset_name,
            }))
          );
        }
      } catch (error) {
        console.error("Failed to fetch assets:", error);
        setAssetOptions([]);
      } finally {
        setIsLoadingAssets(false);
      }
    };

    fetchAssets();
  }, [formValues.departmentId, formValues.kategori]);

  React.useEffect(() => {
    if (!locationText) {
      return;
    }
    setFormValues((prev) => ({ ...prev, location: locationText }));
  }, [locationText]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormValues((prev) => {
      if (name === "departmentId") {
        return {
          ...prev,
          departmentId: value,
          departmentName: value,
          assetId: "",
          assetName: "",
        };
      }

      if (name === "kategori") {
        return {
          ...prev,
          kategori: value,
          assetId: "",
          assetName: "",
        };
      }

      if (name === "assetId") {
        const selectedAsset = assetOptions.find(
          (asset) => asset.value === value
        );
        return {
          ...prev,
          assetId: value,
          assetName: selectedAsset?.label || "",
        };
      }

      return { ...prev, [name]: value };
    });
  };

  const handleFileChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      setFormValues((prev) => ({ ...prev, attachment: event.target.files[0] }));
    }
  };

  const handleRemoveAttachment = () => {
    setFormValues((prev) => ({ ...prev, attachment: null }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setShowConfirmation(true);
  };

  const processSubmit = async () => {
    setShowConfirmation(false);
    setIsSubmitting(true);

    const externalUser = JSON.stringify({
      name_external: formValues.name,
      email_external: formValues.email,
      phone_number_external: formValues.phone,
    });

    const incident = JSON.stringify({
      name_incident: formValues.title,
      description_incident: formValues.description,
      priority_level_incident: formValues.prioritas,
      category_incident: formValues.kategori,
      location_incident: formValues.location,
      date_incident: formValues.date,
      attachment_incident: "",
    });

    const ticket = JSON.stringify({
      note_ticket: formValues.description,
    });

    const assets = [];
    if (formValues.assetId) {
      assets.push({ asset_id: formValues.assetId });
    }

    const formData = new FormData();
    formData.append("externalUser", externalUser);
    formData.append("incident", incident);
    formData.append("ticket", ticket);
    formData.append("assets", JSON.stringify(assets));
    if (formValues.attachment) {
      formData.append("attachment_incident", formValues.attachment);
    }

    try {
      const headers = {
        "Content-Type": "multipart/form-data",
      };

      const token = localStorage.getItem("jwt_token");
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await axios.post(INCIDENT_CREATE_ENDPOINT, formData, {
        headers,
      });

      const newTicketId =
        response?.data?.data?.code_ticket ||
        response?.data?.incident?.id_public_incident ||
        response?.data?.ticket?.id_public_incident ||
        response?.data?.data?.id_public_incident ||
        response?.data?.ticket_id ||
        "";

      // --- MULAI PERUBAHAN DISINI ---
      // Send email notification to user
      try {
        // Ganti URL ini dengan alamat domain Anda tempat file php tadi disimpan
        const emailEndpoint = "https://sedia.xyz/api/send-email.php";

        await axios.post(
          emailEndpoint,
          {
            email: formValues.email, // Email tujuan (masyarakat)
            name: formValues.name, // Nama masyarakat
            ticketCode: newTicketId, // Kode tiket dari respon backend
            title: formValues.title,
            category: formValues.kategori,
            status: "Diajukan", // Status awal
            description: formValues.description,
          },
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );
        console.log("Email notification sent successfully");
      } catch (emailError) {
        // Log error tapi jangan hentikan flow agar user tetap melihat popup sukses tiket
        console.error("Failed to send email notification:", emailError);
      }
      // 2. KIRIM WHATSAPP (BARU)
      try {
        const waEndpoint = "https://sedia.xyz/api/send-wa.php"; // Arahkan ke file php baru
        await axios.post(waEndpoint, {
          phone: formValues.phone, // Pastikan field ini ada di formValues
          name: formValues.name,
          ticketCode: newTicketId,
          title: formValues.title,
          category: formValues.kategori,
          status: "Diajukan",
        });
        console.log("WhatsApp notification sent");
      } catch (waError) {
        console.error("Failed to send WA:", waError);
      }

      setPopupData({
        type: "success",
        title: "Pengaduan Berhasil Dikirim",
        message:
          response.data.message ||
          "Terima kasih! Laporan Anda telah kami terima.",
        ticketId: newTicketId,
      });
      setFormValues(initialFormValues);
    } catch (error) {
      console.error("Error submitting complaint:", error);
      setPopupData({
        type: "error",
        title: "Terjadi Kesalahan",
        message:
          error.response?.data?.message ||
          error.message ||
          "Gagal mengirim pengaduan. Silakan coba lagi.",
      });
    } finally {
      setIsSubmitting(false);
      setShowPopup(true);
    }
  };

  const cardClasses = isDarkMode
    ? "border-indigo-300 bg-gray-900 text-gray-100"
    : "border-indigo-500 bg-white";
  const headingClasses = isDarkMode
    ? "text-indigo-200 border-indigo-300"
    : "text-indigo-500 border-indigo-500";
  const inputBaseClasses = `w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-300 ${
    isDarkMode
      ? "bg-gray-900 border-gray-700 text-gray-100 placeholder-gray-400"
      : "bg-white border-indigo-500 text-gray-900 placeholder-gray-500"
  }`;
  const iconMutedClass = isDarkMode ? "text-gray-500" : "text-gray-400";
  const infoLinkClass = isDarkMode ? "text-blue-300" : "text-blue-500";
  const warningLinkClass = isDarkMode ? "text-rose-300" : "text-red-500";
  const fileLabelClasses = isDarkMode
    ? "bg-gray-900 text-indigo-200 border-indigo-300 hover:bg-indigo-500 hover:text-white"
    : "bg-white text-indigo-500 border-indigo-500 hover:bg-indigo-500 hover:text-white";
  const submitButtonClasses = isDarkMode
    ? "bg-indigo-400 hover:bg-indigo-500 disabled:bg-indigo-300"
    : "bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-300";

  return (
    <section className="py-30 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div
          className={`max-w-3xl mx-auto border-2 p-8 rounded-lg shadow-lg transition-colors duration-300 ${cardClasses}`}
        >
          <div className="text-center">
            <h2
              className={`text-2xl font-bold mb-8 px-6 py-3 rounded-full inline-block border-2 transition-colors duration-300 ${headingClasses}`}
            >
              Sampaikan Pengaduan Anda!
            </h2>
          </div>
          <form onSubmit={handleSubmit}>
            {TEXT_FIELDS.map((field) => (
              <div key={field.placeholder} className="mb-4">
                <input
                  type={field.type}
                  name={field.name}
                  value={formValues[field.name]}
                  onChange={handleInputChange}
                  className={inputBaseClasses}
                  placeholder={field.placeholder}
                  required
                />
              </div>
            ))}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <FormSelectField
                name="departmentId"
                value={formValues.departmentId}
                onChange={handleInputChange}
                placeholder={
                  departmentSelectOptions.length > 0
                    ? "Pilih OPD Tujuan *"
                    : "OPD tidak tersedia"
                }
                options={departmentSelectOptions}
                required
                disabled={departmentSelectOptions.length === 0}
                isDarkMode={isDarkMode}
              />
              <FormSelectField
                name="kategori"
                value={formValues.kategori}
                onChange={handleInputChange}
                placeholder="Pilih Kategori *"
                options={CATEGORY_OPTIONS}
                required
                isDarkMode={isDarkMode}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <FormSelectField
                name="prioritas"
                value={formValues.prioritas}
                onChange={handleInputChange}
                placeholder="Pilih Prioritas *"
                options={PRIORITY_OPTIONS}
                required
                isDarkMode={isDarkMode}
              />
              <FormSelectField
                name="assetId"
                value={formValues.assetId}
                onChange={handleInputChange}
                placeholder={
                  isLoadingAssets
                    ? "Memuat aset..."
                    : assetOptions.length > 0
                    ? "Pilih Aset (Opsional)"
                    : formValues.departmentId && formValues.kategori
                    ? "Tidak ada aset untuk kombinasi ini"
                    : "Pilih OPD dan kategori terlebih dahulu"
                }
                options={assetOptions}
                disabled={isLoadingAssets || assetOptions.length === 0}
                isDarkMode={isDarkMode}
              />
            </div>
            <div className="mb-3">
              <textarea
                name="description"
                value={formValues.description}
                onChange={handleInputChange}
                className={`${inputBaseClasses} min-h-[140px]`}
                rows="5"
                placeholder="Deskripsi Pengaduan *"
                required
              ></textarea>
            </div>
            <div className="mb-4">
              {formValues.attachment ? (
                <div className={`flex items-center justify-between px-4 py-2 rounded-lg border ${isDarkMode ? "border-indigo-300 bg-gray-800" : "border-indigo-500 bg-indigo-50"}`}>
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <Paperclip className={`h-5 w-5 flex-shrink-0 ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`} />
                    <span className={`text-sm truncate ${isDarkMode ? "text-gray-200" : "text-gray-700"}`}>
                      {formValues.attachment.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveAttachment}
                    className={`ml-2 p-1 rounded-full hover:bg-red-100 transition-colors ${isDarkMode ? "text-red-400 hover:bg-red-900/30" : "text-red-500"}`}
                    title="Hapus gambar"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <label
                  className={`inline-flex items-center px-4 py-2 rounded-lg tracking-wide uppercase border cursor-pointer transition-colors duration-300 ${fileLabelClasses}`}
                >
                  <Paperclip className="h-5 w-5 mr-2" />
                  <span className="text-sm leading-normal">
                    Lampirkan Gambar
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </label>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <div className="relative">
                  <input
                    type="text"
                    name="location"
                    value={formValues.location}
                    onChange={handleInputChange}
                    className={`${inputBaseClasses} pl-10 pr-36`}
                    placeholder="Lokasi *"
                    required
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2">
                    <MapPin className={`h-5 w-5 ${iconMutedClass}`} />
                  </span>
                  <button
                    type="button"
                    onClick={requestLocation}
                    disabled={isLocating}
                    className={`absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold rounded-full px-3 py-1 ${
                      isDarkMode
                        ? "bg-indigo-600 text-white hover:bg-indigo-500 disabled:bg-indigo-400"
                        : "bg-indigo-100 text-indigo-700 hover:bg-indigo-200 disabled:text-indigo-400"
                    }`}
                  >
                    {isLocating ? "Mengambil..." : "Lokasi Saat Ini"}
                  </button>
                </div>
                {locationError && (
                  <p
                    className={`mt-2 text-sm ${
                      isDarkMode ? "text-rose-300" : "text-red-500"
                    }`}
                  >
                    {locationError}
                  </p>
                )}
              </div>
              <div className="relative">
                <input
                  type="date"
                  name="date"
                  value={new Date().toLocaleDateString("en-CA")} // 'en-CA' outputs YYYY-MM-DD format
                  readOnly
                  className={`${inputBaseClasses} pl-10 bg-gray-100 cursor-not-allowed`}
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2">
                  <Calendar className={`h-5 w-5 ${iconMutedClass}`} />
                </span>
              </div>
            </div>
            <div className="text-center mb-4">
              <Link to="/artikel" className={`font-semibold ${infoLinkClass} hover:underline`}>
                Perhatikan Cara Menyampaikan Pengaduan Yang Baik dan Benar
              </Link>
            </div>
            <div className="text-center mb-6">
              <a href="#" className={`font-semibold ${warningLinkClass}`}>
                Cek Kembali Laporan Anda Sebelum Submit!
              </a>
            </div>
            <div className="text-center">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`font-extrabold text-white px-8 py-3 rounded-full transition-colors duration-300 ${submitButtonClasses}`}
              >
                {isSubmitting ? "MENGIRIM..." : "SUBMIT"}
              </button>
            </div>
          </form>
        </div>
      </div>
      {showPopup && (
        <ResponsePopup
          {...popupData}
          onClose={() => setShowPopup(false)}
          isDarkMode={isDarkMode}
        />
      )}
      {showConfirmation && (
        <ConfirmationPopup
          title="Konfirmasi Submit"
          message="Apakah Anda yakin ingin mengirimkan pengaduan ini? Pastikan semua data sudah benar."
          onConfirm={processSubmit}
          onCancel={() => setShowConfirmation(false)}
          isDarkMode={isDarkMode}
        />
      )}
    </section>
  );
}
