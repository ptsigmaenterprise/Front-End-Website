import React, { useState, useMemo, useEffect } from "react";
import axios from "axios";
import { MapPin, Calendar, Paperclip, Plus, Trash2, X } from "lucide-react";
import FormSelectField from "./FormSelectField.jsx";
import { createIncident } from "../../services/incidentService.js";
import { createRequest } from "../../services/requestService.js";
import ResponsePopup from "../ui/ResponsePopup.jsx";
import ConfirmationPopup from "../ui/ConfirmationPopup.jsx";
import { decodeJwt } from "../../utils/jwt.js";
import useCurrentLocation from "../../hooks/useCurrentLocation.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const SIKONFI_API_URL = "https://api-sikonfi.vercel.app/api/v1";

const OPD_OPTIONS = [
  { value: "Dinas Pemuda dan Olahraga", label: "Dinas Pemuda dan Olahraga" },
  {
    value: "Dinas Komunikasi dan Informatika",
    label: "Dinas Komunikasi dan Informatika",
  },
];

const allReportTypes = [
  { value: "pengaduan", label: "Pengaduan" },
  { value: "permintaan", label: "Permintaan" },
  { value: "pembaruan", label: "Pembaruan" },
  { value: "kepegawaian", label: "Kepegawaian" },
];
const defaultReportTypes = allReportTypes.filter(
  (type) => type.value !== "pembaruan"
);

const incidentCategoryOptions = [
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

const requestCategoryOptions = [
  { value: "Pembuatan Akun Baru", label: "Pembuatan Akun Baru" },
  { value: "Reset Password", label: "Reset Password" },
  { value: "Penambahan Hak Akses User", label: "Penambahan Hak Akses User" },
  {
    value: "Pencabutan / Penonaktifan Hak Akses User",
    label: "Pencabutan / Penonaktifan Hak Akses User",
  },
  {
    value: "Pembuatan Email Dinas / Group Email",
    label: "Pembuatan Email Dinas / Group Email",
  },
  {
    value: "Instalasi Software yang Diizinkan",
    label: "Instalasi Software yang Diizinkan",
  },
  {
    value: "Penggunaan / Peminjaman Perangkat (Laptop/HP/Proyektor)",
    label: "Penggunaan / Peminjaman Perangkat (Laptop/HP/Proyektor)",
  },
  {
    value: "Penggantian / Perbaikan Perangkat",
    label: "Penggantian / Perbaikan Perangkat",
  },
  {
    value: "Setting / Sharing Printer & Scanner",
    label: "Setting / Sharing Printer & Scanner",
  },
  {
    value: "Konfigurasi Jaringan Skala Kecil (IP Static, VPN, LAN)",
    label: "Konfigurasi Jaringan Skala Kecil (IP Static, VPN, LAN)",
  },
  {
    value: "Akses / Penggunaan Ruangan atau Fasilitas Kantor",
    label: "Akses / Penggunaan Ruangan atau Fasilitas Kantor",
  },
  {
    value: "Pembuatan / Pencetakan Dokumen Resmi",
    label: "Pembuatan / Pencetakan Dokumen Resmi",
  },
  {
    value: "Penambahan Pengguna / Penyesuaian di Aplikasi",
    label: "Penambahan Pengguna / Penyesuaian di Aplikasi",
  },
  {
    value: "Pembuatan VM Baru / Penempatan Aplikasi di VM",
    label: "Pembuatan VM Baru / Penempatan Aplikasi di VM",
  },
  {
    value: "Change Konfigurasi Layanan / Sistem",
    label: "Change Konfigurasi Layanan / Sistem",
  },
  {
    value: "Servis / Perawatan Kendaraan Dinas",
    label: "Servis / Perawatan Kendaraan Dinas",
  },
  {
    value: "Penataan atau Pengadaan Furnitur Baru",
    label: "Penataan atau Pengadaan Furnitur Baru",
  },
  {
    value: "Peminjaman / Penggantian Peralatan Teknis",
    label: "Peminjaman / Penggantian Peralatan Teknis",
  },
  { value: "Lainnya", label: "Lainnya" },
];

const priorityOptions = [
  { value: "Low", label: "Rendah" },
  { value: "Medium", label: "Sedang" },
  { value: "High", label: "Tinggi" },
];

const kepegawaianCategoryOptions = [
  { value: "Mutasi", label: "Mutasi" },
  { value: "Promosi", label: "Promosi" },
];

const baseFormData = {
  judulLaporan: "",
  opdTujuan: "",
  category: "",
  prioritas: "",
  deskripsiLaporan: "",
  attachment: null,
  lokasi: "",
  tanggal: "",
};

export default function OPDReportForm({ isDarkMode = false }) {
  const [reportTypes, setReportTypes] = useState(defaultReportTypes);
  const [reportType, setReportType] = useState("pengaduan");
  const { locationText, isLocating, locationError, requestLocation } =
    useCurrentLocation();

  useEffect(() => {
    const resolveRole = () => {
      const storedRole = localStorage.getItem("user_role");
      if (storedRole) return storedRole;
      try {
        const token = localStorage.getItem("jwt_token");
        if (token) {
          const decoded = decodeJwt(token);
          return decoded?.role || decoded?.user_role || null;
        }
      } catch (error) {
        console.error("Failed to decode user role:", error);
      }
      return null;
    };

    const userRole = resolveRole();
    const isAdminDiskominfo =
      typeof userRole === "string" &&
      userRole.toLowerCase() === "admin_diskominfo";

    if (isAdminDiskominfo) {
      setReportTypes(allReportTypes);
    } else {
      setReportTypes(defaultReportTypes);
      setReportType((prev) => (prev === "pembaruan" ? "pengaduan" : prev));
    }

    // Auto-populate OPD from user's department
    const getUserDepartment = () => {
      try {
        const userProfile = localStorage.getItem("user_profile");
        if (userProfile) {
          const profile = JSON.parse(userProfile);
          return profile.department || profile.department_name || null;
        }

        const token = localStorage.getItem("jwt_token");
        if (token) {
          const decoded = decodeJwt(token);
          return decoded?.department || decoded?.department_name || null;
        }
      } catch (error) {
        console.error("Failed to get user department:", error);
      }
      return null;
    };

    const userDepartment = getUserDepartment();
    if (userDepartment) {
      setKepegawaianFormData((prev) => ({
        ...prev,
        opdTujuan: userDepartment,
      }));
    }
  }, []);

  const [fileName, setFileName] = useState("");
  const today = useMemo(() => new Date().toISOString().split("T")[0], []);

  const [formData, setFormData] = useState(() => ({
    ...baseFormData,
    tanggal: today,
  }));

  const [pembaruanFormData, setPembaruanFormData] = useState({
    judul: "",
    versiPatch: "",
    prasyarat: "",
    target: "",
    deskripsi: "",
    attachment: null,
  });
  const [pembaruanFileName, setPembaruanFileName] = useState("");

  const [kepegawaianFormData, setKepegawaianFormData] = useState({
    judul: "",
    opdTujuan: "",
    kategori: "",
    prioritas: "",
    namaHR: "",
    deskripsi: "",
    attachment: null,
    tanggal: today,
  });
  const [kepegawaianFileName, setKepegawaianFileName] = useState("");

  const [assetOptions, setAssetOptions] = useState([]);
  const [isLoadingAssets, setIsLoadingAssets] = useState(false);
  const [selectedAssets, setSelectedAssets] = useState([{ assetId: "" }]);

  const [hrOptions, setHrOptions] = useState([]);
  const [isLoadingHR, setIsLoadingHR] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [popupData, setPopupData] = useState({});
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    const isIncidentReport = reportType === "pengaduan";
    const isRequestReport = reportType === "permintaan";
    if (!isIncidentReport && !isRequestReport) {
      setAssetOptions([]);
      return;
    }

    if (!formData.opdTujuan || !formData.category) {
      setAssetOptions([]);
      return;
    }

    const fetchAssets = async () => {
      setIsLoadingAssets(true);
      try {
        const token = localStorage.getItem("jwt_token");
        const config = token
          ? { headers: { Authorization: `Bearer ${token}` } }
          : {};

        const params = new URLSearchParams();
        params.append("type", isRequestReport ? "request" : "incident");
        params.append("department", formData.opdTujuan);
        if (isIncidentReport) {
          params.append("category_incident", formData.category);
        } else if (isRequestReport) {
          params.append("category_request", formData.category);
          
          // Get user section for request type
          const getUserSection = () => {
            try {
              const userProfile = localStorage.getItem("user_profile");
              if (userProfile) {
                const profile = JSON.parse(userProfile);
                return profile.section || profile.section_name || null;
              }

              if (token) {
                const decoded = decodeJwt(token);
                return decoded?.section || decoded?.section_name || null;
              }
            } catch (error) {
              console.error("Failed to get user section:", error);
            }
            return null;
          };

          const userSection = getUserSection();
          if (userSection) {
            params.append("section", userSection);
          }
        }

        const response = await axios.get(
          `${API_BASE_URL}/assets/by-category?${params.toString()}`,
          config
        );
        const responsePayload = response.data?.data ?? response.data ?? [];
        const assets = Array.isArray(responsePayload)
          ? responsePayload
          : Array.isArray(responsePayload.assets)
          ? responsePayload.assets
          : [];

        if (!Array.isArray(assets)) {
          console.warn("Unexpected assets payload shape:", responsePayload);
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
  }, [reportType, formData.opdTujuan, formData.category]);

  useEffect(() => {
    if (reportType !== "kepegawaian") {
      setHrOptions([]);
      return;
    }

    const fetchHR = async () => {
      setIsLoadingHR(true);
      try {
        const token = localStorage.getItem("jwt_token");
        const config = token
          ? { headers: { Authorization: `Bearer ${token}` } }
          : {};

        const response = await axios.get(`${SIKONFI_API_URL}/hr`, config);
        const hrData = response.data?.data || response.data || [];
        setHrOptions(
          hrData.map((hr) => ({
            value: hr.id || hr.hr_id || hr.name,
            label: hr.name || hr.hr_name || hr.full_name,
          }))
        );
      } catch (error) {
        console.error("Failed to fetch HR data:", error);
        setHrOptions([]);
      } finally {
        setIsLoadingHR(false);
      }
    };

    fetchHR();
  }, [reportType]);

  useEffect(() => {
    if (!locationText || reportType === "pembaruan") {
      return;
    }
    setFormData((prev) => ({ ...prev, lokasi: locationText }));
  }, [locationText, reportType]);

  useEffect(() => {
    setFormData((prev) => ({ ...prev, category: "" }));
  }, [reportType]);

  const categoryOptions =
    reportType === "permintaan"
      ? requestCategoryOptions
      : incidentCategoryOptions;

  const selectConfig = {
    opdTujuan: {
      placeholder: "Pilih OPD Tujuan *",
      options: OPD_OPTIONS,
      disabled: false,
    },
    category: {
      placeholder: "Pilih Kategori *",
      options: categoryOptions,
    },
    prioritas: {
      placeholder: "Pilih Prioritas *",
      options: priorityOptions,
    },
  };

  const getAssetPlaceholder = (index) => {
    if (isLoadingAssets) return "Memuat Aset...";
    if (assetOptions.length === 0) {
      if (!formData.opdTujuan || !formData.category) {
        return "Aset terkait (pilih OPD dan kategori terlebih dahulu)";
      }
      return "Tidak ada aset yang sesuai";
    }
    return `Pilih Aset ${index + 1} *`;
  };

  const [patchVersionOptions, setPatchVersionOptions] = useState([]);

  useEffect(() => {
    if (reportType !== "pembaruan") return;

    const fetchPatchVersions = async () => {
      try {
        const token = localStorage.getItem("jwt_token");
        const config = token
          ? { headers: { Authorization: `Bearer ${token}` } }
          : {};

        const response = await axios.get(
          `${SIKONFI_API_URL}/ci?ci_type=Patch`,
          config
        );
        const data = response.data?.data || [];

        const patches = data.map((item) => ({
          value: item.ci_id,
          label: `${item.ci_name} ${item.version}`,
          original: item,
        }));
        setPatchVersionOptions(patches);
      } catch (error) {
        console.error("Failed to fetch patch versions:", error);
        setPatchVersionOptions([]);
      }
    };

    fetchPatchVersions();
  }, [reportType]);

  useEffect(() => {
    if (!pembaruanFormData.versiPatch || patchVersionOptions.length === 0)
      return;

    const selectedOption = patchVersionOptions.find(
      (opt) => opt.value === pembaruanFormData.versiPatch
    );

    if (selectedOption?.original) {
      const item = selectedOption.original;
      const targetString = `update pada ${item.ci_name} pada seksi ${
        item.section?.section_name || "..."
      } di department ${item.department?.department_name || "..."}`;

      setPembaruanFormData((prev) => ({ ...prev, target: targetString }));
    }
  }, [pembaruanFormData.versiPatch, patchVersionOptions]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => {
      if (name === "opdTujuan") {
        // Reset selected assets when OPD changes
        setSelectedAssets([{ assetId: "" }]);
        return {
          ...prev,
          opdTujuan: value,
        };
      }

      if (name === "category") {
        // Reset assets when category changes
        setSelectedAssets([{ assetId: "" }]);
        return {
          ...prev,
          category: value,
        };
      }

      return { ...prev, [name]: value };
    });
  };

  const handleAssetChange = (index, value) => {
    const newAssets = [...selectedAssets];
    newAssets[index] = { assetId: value };
    setSelectedAssets(newAssets);
  };

  const handleAddAsset = () => {
    setSelectedAssets([...selectedAssets, { assetId: "" }]);
  };

  const handleRemoveAsset = (index) => {
    if (selectedAssets.length > 1) {
      const newAssets = selectedAssets.filter((_, i) => i !== index);
      setSelectedAssets(newAssets);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prev) => ({ ...prev, attachment: e.target.files[0] }));
      setFileName(e.target.files[0].name);
    }
  };

  const handleRemoveFile = () => {
    setFormData((prev) => ({ ...prev, attachment: null }));
    setFileName("");
  };

  const handlePembaruanInputChange = (event) => {
    const { name, value } = event.target;
    setPembaruanFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePembaruanFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setPembaruanFormData((prev) => ({
        ...prev,
        attachment: e.target.files[0],
      }));
      setPembaruanFileName(e.target.files[0].name);
    }
  };

  const handleRemovePembaruanFile = () => {
    setPembaruanFormData((prev) => ({ ...prev, attachment: null }));
    setPembaruanFileName("");
  };

  const handleKepegawaianInputChange = (event) => {
    const { name, value } = event.target;
    setKepegawaianFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleKepegawaianFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setKepegawaianFormData((prev) => ({
        ...prev,
        attachment: e.target.files[0],
      }));
      setKepegawaianFileName(e.target.files[0].name);
    }
  };

  const handleRemoveKepegawaianFile = () => {
    setKepegawaianFormData((prev) => ({ ...prev, attachment: null }));
    setKepegawaianFileName("");
  };

  const resetForm = () => {
    setFormData({ ...baseFormData, tanggal: today });
    setFileName("");
    setSelectedAssets([{ assetId: "" }]);
    setPembaruanFormData({
      judul: "",
      versiPatch: "",
      prasyarat: "",
      target: "",
      deskripsi: "",
      attachment: null,
    });
    setPembaruanFileName("");
    setKepegawaianFormData({
      judul: "",
      opdTujuan: "",
      kategori: "",
      prioritas: "",
      namaHR: "",
      deskripsi: "",
      attachment: null,
      tanggal: today,
    });
    setKepegawaianFileName("");
    setReportType("pengaduan");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setShowConfirmation(true);
  };

  const processSubmit = async () => {
    setShowConfirmation(false);
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem("jwt_token");
      if (!token) {
        throw new Error("Authentication token not found.");
      }

      if (reportType === "kepegawaian") {
        // Get HR name from selected HR option
        const selectedHR = hrOptions.find(
          (hr) => hr.value === kepegawaianFormData.namaHR
        );
        const hrName = selectedHR?.label || "";

        const ticket = {
          department_ticket: kepegawaianFormData.opdTujuan,
        };

        const staffing = {
          name_staffing: kepegawaianFormData.judul,
          description: kepegawaianFormData.deskripsi,
          hr_id: kepegawaianFormData.namaHR,
          hr_name: hrName,
          category_staffing: kepegawaianFormData.kategori,
          priority_level: kepegawaianFormData.prioritas,
          date_staffing: new Date().toLocaleDateString("en-CA"), // YYYY-MM-DD
          attachment_staffing: "",
        };

        const data = new FormData();
        data.append("ticket", JSON.stringify(ticket));
        data.append("staffing", JSON.stringify(staffing));

        if (kepegawaianFormData.attachment) {
          data.append("attachment_staffing", kepegawaianFormData.attachment);
        }

        const response = await axios.post(
          "https://back-end-manpro.vercel.app/api/staffing/create",
          data,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );

        setPopupData({
          type: "success",
          title: "Kepegawaian Terkirim!",
          message:
            response.data.message ||
            "Permintaan kepegawaian Anda telah berhasil dikirim dan akan segera diproses.",
          ticketId:
            response.data.data?.code_staffing || response.data.code_staffing,
        });
        resetForm();
      } else if (reportType === "pembaruan") {
        const selectedOption = patchVersionOptions.find(
          (opt) => opt.value === pembaruanFormData.versiPatch
        );

        const payload = {
          name_renewal: pembaruanFormData.judul,
          patch_id: pembaruanFormData.versiPatch,
          version_patch: selectedOption?.original?.version || "",
          prerequisites: pembaruanFormData.prasyarat,
          target_group: pembaruanFormData.target,
          description: pembaruanFormData.deskripsi,
        };

        const response = await axios.post(
          "https://back-end-manpro.vercel.app/api/renewals/create",
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        setPopupData({
          type: "success",
          title: "Pembaruan Terkirim!",
          message:
            response.data.message ||
            "Permintaan pembaruan Anda telah berhasil dikirim dan akan segera diproses.",
          ticketId: response.data.code_renewal,
        });
      } else {
        // Build assets payload from selectedAssets array
        const assetsPayload = selectedAssets
          .filter((asset) => asset.assetId) // Only include non-empty selections
          .map((asset) => ({ asset_id: asset.assetId }));

        const data = new FormData();
        if (formData.attachment) {
          data.append(
            reportType === "pengaduan"
              ? "attachment_incident"
              : "attachment_request",
            formData.attachment
          );
        }
        data.append("assets", JSON.stringify(assetsPayload));

        let response;
        if (reportType === "pengaduan") {
          const ticket = {
            note_ticket: formData.deskripsiLaporan,
          };
          const incident = {
            name_incident: formData.judulLaporan,
            description_incident: formData.deskripsiLaporan,
            priority_level_incident: formData.prioritas,
            category_incident: formData.category,
            location_incident: formData.lokasi,
            date_incident: formData.tanggal,
          };
          data.append("ticket", JSON.stringify(ticket));
          data.append("incident", JSON.stringify(incident));

          response = await createIncident(data, token);
          const ticketId = response?.data?.code_ticket || "";
          const estimateTime = response?.data?.estimate_time || "";

          setPopupData({
            type: "success",
            title: "Laporan Terkirim!",
            message: response.message,
            ticketId,
            estimateTime,
          });
        } else {
          // Permintaan
          const ticket = {};
          const request = {
            name_request: formData.judulLaporan,
            description_request: formData.deskripsiLaporan,
            category_request: formData.category,
            location_request: formData.lokasi,
            date_request: formData.tanggal,
          };
          data.append("ticket", JSON.stringify(ticket));
          data.append("request", JSON.stringify(request));

          response = await createRequest(data, token);
          const requestId = response?.data?.code_request || "";

          setPopupData({
            type: "success",
            title: "Permintaan Terkirim!",
            message: response.message,
            ticketId: requestId,
          });
        }
      }
      resetForm();
    } catch (error) {
      setPopupData({
        type: "error",
        title: "Terjadi Kesalahan",
        message:
          error.message || `Gagal mengirim ${reportType}. Silakan coba lagi.`,
      });
    } finally {
      setIsSubmitting(false);
      setShowPopup(true);
    }
  };

  const handleClosePopup = () => {
    setShowPopup(false);
    setPopupData({});
  };

  const inputClass = `w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-300 ${
    isDarkMode
      ? "bg-gray-900 border-gray-700 text-gray-100 placeholder-gray-400"
      : "bg-white border-indigo-500 text-gray-900 placeholder-gray-500"
  }`;

  const textareaClass = `w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-300 ${
    isDarkMode
      ? "bg-gray-900 border-gray-700 text-gray-100 placeholder-gray-400"
      : "bg-white border-indigo-500 text-gray-900 placeholder-gray-500"
  }`;

  const labelClass = `inline-flex items-center px-4 py-2 rounded-lg tracking-wide uppercase border cursor-pointer transition-colors duration-300 ${
    isDarkMode
      ? "bg-gray-900 text-indigo-200 border-indigo-300 hover:bg-indigo-500 hover:text-white"
      : "bg-white text-indigo-500 border-indigo-500 hover:bg-indigo-500 hover:text-white"
  }`;

  const renderFormContent = () => {
    if (reportType === "kepegawaian") {
      return (
        <>
          <div className="mb-4">
            <input
              type="text"
              name="judul"
              value={kepegawaianFormData.judul}
              onChange={handleKepegawaianInputChange}
              className={inputClass}
              placeholder="Judul Kepegawaian *"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <input
              type="text"
              name="opdTujuan"
              value={kepegawaianFormData.opdTujuan}
              className={`${inputClass} cursor-not-allowed`}
              placeholder="OPD *"
              readOnly
              required
            />
            <FormSelectField
              name="kategori"
              value={kepegawaianFormData.kategori}
              onChange={handleKepegawaianInputChange}
              placeholder="Pilih Kategori *"
              options={kepegawaianCategoryOptions}
              isDarkMode={isDarkMode}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <FormSelectField
              name="prioritas"
              value={kepegawaianFormData.prioritas}
              onChange={handleKepegawaianInputChange}
              placeholder="Pilih Prioritas *"
              options={priorityOptions}
              isDarkMode={isDarkMode}
              required
            />
            <FormSelectField
              name="namaHR"
              value={kepegawaianFormData.namaHR}
              onChange={handleKepegawaianInputChange}
              placeholder={isLoadingHR ? "Memuat HR..." : "Pilih HR *"}
              options={hrOptions}
              isDarkMode={isDarkMode}
              disabled={isLoadingHR || hrOptions.length === 0}
              required
            />
          </div>

          <div className="mb-4">
            <textarea
              name="deskripsi"
              value={kepegawaianFormData.deskripsi}
              onChange={handleKepegawaianInputChange}
              className={textareaClass}
              rows="5"
              placeholder="Deskripsi Kepegawaian *"
              required
            ></textarea>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="relative">
              <input
                type="date"
                name="tanggal"
                value={new Date().toLocaleDateString("en-CA")}
                className={`${inputClass} pl-10 cursor-not-allowed`}
                readOnly
                required
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2">
                <Calendar
                  className={`h-5 w-5 ${
                    isDarkMode ? "text-gray-500" : "text-gray-400"
                  }`}
                />
              </span>
            </div>

            <div>
              {kepegawaianFormData.attachment ? (
                <div
                  className={`flex items-center justify-between px-4 py-2 rounded-lg border ${
                    isDarkMode
                      ? "border-indigo-300 bg-gray-800"
                      : "border-indigo-500 bg-indigo-50"
                  }`}
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <Paperclip
                      className={`h-5 w-5 flex-shrink-0 ${
                        isDarkMode ? "text-indigo-400" : "text-indigo-500"
                      }`}
                    />
                    <span
                      className={`text-sm truncate ${
                        isDarkMode ? "text-gray-200" : "text-gray-700"
                      }`}
                    >
                      {kepegawaianFileName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveKepegawaianFile}
                    className={`ml-2 p-1 rounded-full hover:bg-red-100 transition-colors ${
                      isDarkMode
                        ? "text-red-400 hover:bg-red-900/30"
                        : "text-red-500"
                    }`}
                    title="Hapus file"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <label className={labelClass}>
                  <Paperclip className="h-5 w-5 mr-2" />
                  <span>Lampirkan File</span>
                  <input
                    type="file"
                    name="attachment"
                    className="hidden"
                    onChange={handleKepegawaianFileChange}
                  />
                </label>
              )}
            </div>
          </div>

          <div className="text-center mb-4">
            <a
              href="#"
              className={isDarkMode ? "text-rose-300" : "text-red-500"}
            >
              Cek Kembali Laporan Anda Sebelum Submit !
            </a>
          </div>

          <div className="text-center">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`font-extrabold text-white px-8 py-3 rounded-full transition-colors duration-300 ${
                isDarkMode
                  ? "bg-indigo-400 hover:bg-indigo-500 disabled:bg-indigo-300"
                  : "bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-300"
              }`}
            >
              {isSubmitting ? "Mengirim..." : "SUBMIT"}
            </button>
          </div>
        </>
      );
    }

    if (reportType === "pembaruan") {
      return (
        <>
          <div className="mb-4">
            <input
              type="text"
              name="judul"
              value={pembaruanFormData.judul}
              onChange={handlePembaruanInputChange}
              className={inputClass}
              placeholder="Judul Pembaruan *"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <FormSelectField
              name="versiPatch"
              value={pembaruanFormData.versiPatch}
              onChange={handlePembaruanInputChange}
              placeholder="Pilih Versi Patch *"
              options={patchVersionOptions}
              isDarkMode={isDarkMode}
              required
            />
            <input
              type="text"
              name="prasyarat"
              value={pembaruanFormData.prasyarat}
              onChange={handlePembaruanInputChange}
              className={inputClass}
              placeholder="Prasyarat *"
              required
            />
          </div>
          <div className="mb-4">
            <input
              type="text"
              name="target"
              value={pembaruanFormData.target}
              onChange={handlePembaruanInputChange}
              className={inputClass}
              placeholder="Target (e.g., URL, server) *"
              required
            />
          </div>
          <div className="mb-4">
            <textarea
              name="deskripsi"
              value={pembaruanFormData.deskripsi}
              onChange={handlePembaruanInputChange}
              className={textareaClass}
              rows="5"
              placeholder="Deskripsi Pembaruan *"
              required
            ></textarea>
          </div>
          <div className="mb-4">
            {pembaruanFormData.attachment ? (
              <div
                className={`flex items-center justify-between px-4 py-2 rounded-lg border ${
                  isDarkMode
                    ? "border-indigo-300 bg-gray-800"
                    : "border-indigo-500 bg-indigo-50"
                }`}
              >
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <Paperclip
                    className={`h-5 w-5 flex-shrink-0 ${
                      isDarkMode ? "text-indigo-400" : "text-indigo-500"
                    }`}
                  />
                  <span
                    className={`text-sm truncate ${
                      isDarkMode ? "text-gray-200" : "text-gray-700"
                    }`}
                  >
                    {pembaruanFileName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRemovePembaruanFile}
                  className={`ml-2 p-1 rounded-full hover:bg-red-100 transition-colors ${
                    isDarkMode
                      ? "text-red-400 hover:bg-red-900/30"
                      : "text-red-500"
                  }`}
                  title="Hapus file"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <label className={labelClass}>
                <Paperclip className="h-5 w-5 mr-2" />
                <span>Lampirkan File</span>
                <input
                  type="file"
                  name="attachment"
                  className="hidden"
                  onChange={handlePembaruanFileChange}
                />
              </label>
            )}
          </div>
          <div className="text-center">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`font-extrabold text-white px-8 py-3 rounded-full transition-colors duration-300 ${
                isDarkMode
                  ? "bg-indigo-400 hover:bg-indigo-500 disabled:bg-indigo-300"
                  : "bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-300"
              }`}
            >
              {isSubmitting ? "Mengirim..." : "SUBMIT"}
            </button>
          </div>
        </>
      );
    }

    return (
      <>
        <div className="mb-4">
          <input
            type="text"
            name="judulLaporan"
            value={formData.judulLaporan}
            onChange={handleInputChange}
            className={inputClass}
            placeholder={`${
              reportType === "permintaan" ? "Judul Permintaan" : "Judul Laporan"
            } *`}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <FormSelectField
            name="opdTujuan"
            value={formData.opdTujuan}
            onChange={handleSelectChange}
            placeholder={selectConfig.opdTujuan.placeholder}
            options={selectConfig.opdTujuan.options}
            isDarkMode={isDarkMode}
            required
          />
          <FormSelectField
            name="category"
            value={formData.category}
            onChange={handleSelectChange}
            placeholder={selectConfig.category.placeholder}
            options={selectConfig.category.options}
            isDarkMode={isDarkMode}
            required
          />
        </div>

        <div className="mb-4">
          <FormSelectField
            name="prioritas"
            value={formData.prioritas}
            onChange={handleSelectChange}
            placeholder={selectConfig.prioritas.placeholder}
            options={selectConfig.prioritas.options}
            isDarkMode={isDarkMode}
            required
          />
        </div>

        <div className="mb-4">
          {selectedAssets.map((asset, index) => (
            <div key={index} className="flex gap-2 mb-3">
              <div className="flex-1">
                <FormSelectField
                  name={`assetId-${index}`}
                  value={asset.assetId}
                  onChange={(e) => handleAssetChange(index, e.target.value)}
                  placeholder={getAssetPlaceholder(index)}
                  options={assetOptions}
                  isDarkMode={isDarkMode}
                  disabled={isLoadingAssets || assetOptions.length === 0}
                  required
                />
              </div>
              <div className="flex gap-2">
                {selectedAssets.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveAsset(index)}
                    className={`px-3 py-2 rounded-lg transition-colors ${
                      isDarkMode
                        ? "bg-red-600 text-white hover:bg-red-700"
                        : "bg-red-500 text-white hover:bg-red-600"
                    }`}
                    title="Hapus Aset"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                )}
                {index === selectedAssets.length - 1 &&
                  assetOptions.length > 0 && (
                    <button
                      type="button"
                      onClick={handleAddAsset}
                      className={`px-3 py-2 rounded-lg transition-colors ${
                        isDarkMode
                          ? "bg-green-600 text-white hover:bg-green-700"
                          : "bg-green-500 text-white hover:bg-green-600"
                      }`}
                      title="Tambah Aset"
                    >
                      <Plus className="h-5 w-5" />
                    </button>
                  )}
              </div>
            </div>
          ))}
        </div>

        <div className="mb-4">
          <textarea
            name="deskripsiLaporan"
            value={formData.deskripsiLaporan}
            onChange={handleInputChange}
            className={textareaClass}
            rows="5"
            placeholder="Deskripsi Laporan *"
            required
          ></textarea>
        </div>
        <div className="mb-4">
          {formData.attachment ? (
            <div
              className={`flex items-center justify-between px-4 py-2 rounded-lg border ${
                isDarkMode
                  ? "border-indigo-300 bg-gray-800"
                  : "border-indigo-500 bg-indigo-50"
              }`}
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Paperclip
                  className={`h-5 w-5 flex-shrink-0 ${
                    isDarkMode ? "text-indigo-400" : "text-indigo-500"
                  }`}
                />
                <span
                  className={`text-sm truncate ${
                    isDarkMode ? "text-gray-200" : "text-gray-700"
                  }`}
                >
                  {fileName}
                </span>
              </div>
              <button
                type="button"
                onClick={handleRemoveFile}
                className={`ml-2 p-1 rounded-full hover:bg-red-100 transition-colors ${
                  isDarkMode
                    ? "text-red-400 hover:bg-red-900/30"
                    : "text-red-500"
                }`}
                title="Hapus gambar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <label className={labelClass}>
              <Paperclip className="h-5 w-5 mr-2" />
              <span className="text-sm leading-normal">Lampirkan Gambar</span>
              <input
                type="file"
                name="attachment"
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
                name="lokasi"
                value={formData.lokasi}
                onChange={handleInputChange}
                className={`${inputClass} pl-10 pr-36`}
                placeholder="Lokasi *"
                required
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2">
                <MapPin
                  className={`h-5 w-5 ${
                    isDarkMode ? "text-gray-500" : "text-gray-400"
                  }`}
                />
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
              name="tanggal"
              value={new Date().toLocaleDateString("en-CA")} // YYYY-MM-DD format in local time
              readOnly
              className={`${inputClass} pl-10 cursor-not-allowed`}
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2">
              <Calendar
                className={`h-5 w-5 ${
                  isDarkMode ? "text-gray-500" : "text-gray-400"
                }`}
              />
            </span>
          </div>
        </div>
        <div className="text-center mb-4">
          <a href="#" className={isDarkMode ? "text-rose-300" : "text-red-500"}>
            Cek Kembali Laporan Anda Sebelum Submit !
          </a>
        </div>
        <div className="text-center">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`font-extrabold text-white px-8 py-3 rounded-full transition-colors duration-300 ${
              isDarkMode
                ? "bg-indigo-400 hover:bg-indigo-500 disabled:bg-indigo-300"
                : "bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-300"
            }`}
          >
            {isSubmitting ? "Mengirim..." : "SUBMIT"}
          </button>
        </div>
      </>
    );
  };

  return (
    <>
      <section className="py-30">
        <div className="container mx-auto px-4">
          <div
            className={`max-w-3xl mx-auto border-2 p-8 rounded-lg shadow-lg transition-colors duration-300 ${
              isDarkMode
                ? "border-indigo-300 bg-gray-900"
                : "border-indigo-500 bg-white"
            }`}
          >
            <div className="text-center">
              <h2
                className={`text-2xl font-bold mb-8 px-6 py-3 rounded-full inline-block border-2 transition-colors duration-300 ${
                  isDarkMode
                    ? "text-indigo-200 border-indigo-300"
                    : "text-indigo-500 border-indigo-500"
                }`}
              >
                Pilih Jenis Laporan Anda
              </h2>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="mb-6">
                <div className="flex flex-wrap justify-center gap-x-6 gap-y-3">
                  {reportTypes.map((type) => (
                    <label
                      key={type.value}
                      className="flex items-center space-x-2 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="reportType"
                        value={type.value}
                        checked={reportType === type.value}
                        onChange={() => setReportType(type.value)}
                        className="form-radio h-5 w-5 text-indigo-600"
                      />
                      <span
                        className={`font-bold transition-colors duration-300 ${
                          isDarkMode ? "text-indigo-200" : "text-indigo-500"
                        }`}
                      >
                        {type.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              {renderFormContent()}
            </form>
          </div>
        </div>
      </section>
      {showPopup && (
        <ResponsePopup
          {...popupData}
          onClose={handleClosePopup}
          isDarkMode={isDarkMode}
        />
      )}
      {showConfirmation && (
        <ConfirmationPopup
          title="Konfirmasi Submit"
          message="Apakah Anda yakin ingin mengirimkan laporan ini? Pastikan semua data sudah benar."
          onConfirm={processSubmit}
          onCancel={() => setShowConfirmation(false)}
          isDarkMode={isDarkMode}
        />
      )}
    </>
  );
}
