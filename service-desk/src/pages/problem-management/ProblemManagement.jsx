import React, { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import {
  DEFAULT_LAYOUT,
  getNavbarVariant,
} from "../../data/navbarVariants.jsx";
import { resolveLayoutFromRole } from "../../data/roleLayoutMap.js";
import { useLogout } from "../../hooks/useLogout.js";
import { Upload, ArrowLeft, FileText, Calendar, Tag, Edit, Save, X } from "lucide-react";
import { getProblemDetail, updateProblem } from "../../services/problemService.js";
import { getStatusClass } from "../../utils/statusColors.js";

const getPriorityClass = (priority) => {
  const baseClasses = "font-bold text-xs px-4 py-2 rounded-full inline-block text-center text-white";
  switch (priority?.toUpperCase()) {
    case "CRITICAL":
      return `${baseClasses} bg-purple-600`;
    case "HIGH":
      return `${baseClasses} bg-red-500`;
    case "MEDIUM":
      return `${baseClasses} bg-yellow-500`;
    case "LOW":
      return `${baseClasses} bg-green-500`;
    default:
      return `${baseClasses} bg-gray-400`;
  }
};

const FormInput = ({ label, id, readOnly, isDarkMode = false, ...props }) => (
  <div>
    {label && (
      <label
        htmlFor={id}
        className={`block text-sm font-medium mb-1 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}
      >
        {label}
      </label>
    )}
    <input
      id={id}
      readOnly={readOnly}
      className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
        isDarkMode
          ? readOnly
            ? "bg-gray-800 border-indigo-700 text-gray-300 cursor-not-allowed"
            : "bg-gray-800 border-indigo-700 text-white placeholder-gray-500"
          : readOnly
            ? "bg-gray-100 border-indigo-500 cursor-not-allowed"
            : "bg-white border-indigo-500 placeholder-gray-400"
      }`}
      {...props}
    />
  </div>
);

const FormTextarea = ({ label, id, readOnly, isDarkMode = false, ...props }) => (
  <div>
    {label && (
      <label
        htmlFor={id}
        className={`block text-sm font-medium mb-1 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}
      >
        {label}
      </label>
    )}
    <textarea
      id={id}
      rows={4}
      readOnly={readOnly}
      className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
        isDarkMode
          ? readOnly
            ? "bg-gray-800 border-indigo-700 text-gray-300 cursor-not-allowed"
            : "bg-gray-800 border-indigo-700 text-white placeholder-gray-500"
          : readOnly
            ? "bg-gray-100 border-indigo-500 cursor-not-allowed"
            : "bg-white border-indigo-500 placeholder-gray-400"
      }`}
      {...props}
    ></textarea>
  </div>
);

const formatDate = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function ProblemManagement() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isViewMode = Boolean(id);

  const [layoutKey, setLayoutKey] = useState(DEFAULT_LAYOUT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [problemData, setProblemData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({
    immediate_cause: "",
    corrective_action: "",
    permanent_action: "",
    implementation_plan: "",
    attachment_analysis: null,
  });
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const handleLogout = useLogout();

  useEffect(() => {
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = React.useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  useEffect(() => {
    const storedRole = localStorage.getItem("user_role");
    setUserRole(storedRole);
    setLayoutKey(resolveLayoutFromRole(storedRole));
  }, []);

  useEffect(() => {
    if (isViewMode && id) {
      const fetchDetail = async () => {
        try {
          setLoading(true);
          const response = await getProblemDetail(id);
          setProblemData(response.data);
        } catch (err) {
          setError(err.message || "Gagal memuat detail Problem.");
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      fetchDetail();
    }
  }, [id, isViewMode]);

  const { links, actions } = useMemo(
    () =>
      getNavbarVariant(layoutKey, {
        onLogout: handleLogout,
        toggleDarkMode,
        isDarkMode,
      }),
    [layoutKey, handleLogout, toggleDarkMode, isDarkMode]
  );

  const handleBack = () => {
    navigate("/problem-management");
  };

  const handleEditClick = () => {
    setIsEditing(true);
    // Populate form data with current problem data
    setEditFormData({
      immediate_cause: problemData?.identifikasi_masalah || "",
      corrective_action: problemData?.tindakan || "",
      permanent_action: problemData?.tindakan_permanen || "",
      implementation_plan: problemData?.rencana_implementasi || "",
      attachment_analysis: null,
    });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditFormData({
      immediate_cause: "",
      corrective_action: "",
      permanent_action: "",
      implementation_plan: "",
      attachment_analysis: null,
    });
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditFormData(prev => ({
        ...prev,
        attachment_analysis: file
      }));
    }
  };

  const handleSaveProblem = async () => {
    try {
      setLoading(true);
      const submitData = {
        ...editFormData,
        status: "proses" // Ubah status menjadi proses
      };
      await updateProblem(id, submitData);
      // Refresh problem data after successful update
      const response = await getProblemDetail(id);
      setProblemData(response.data);
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating problem:", error);
      setError(error.message || "Gagal menyimpan perubahan");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`relative font-sans min-h-screen transition-colors duration-500 ${isDarkMode ? "bg-gray-950 text-gray-300" : "bg-white text-gray-900"}`}>
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "url('/images/backgrounds/page-bg.png')",
            backgroundSize: "cover",
            backgroundAttachment: "scroll",
          }}
        >
          <div
            className="absolute bottom-0 left-0 w-full h-1/3"
            style={{
              background:
                "linear-gradient(to top, rgba(79, 70, 229, 1), transparent)",
            }}
          ></div>
          {isDarkMode && <div className="absolute inset-0 bg-black/40" />}
        </div>
        <div className="relative z-10">
          <Navbar
            links={links}
            activeLink="/problem-management"
            actions={actions}
            isDarkMode={isDarkMode}
          />
          <div className={`flex flex-col items-center justify-center min-h-[400px] ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
            <div className={`mx-auto h-8 w-8 animate-spin rounded-full border-4 ${isDarkMode ? "border-indigo-800 border-t-indigo-400" : "border-indigo-200 border-t-indigo-500"}`}></div>
            <p className="mt-2">Memuat detail Problem...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`relative font-sans min-h-screen transition-colors duration-500 ${isDarkMode ? "bg-gray-950 text-gray-300" : "bg-white text-gray-900"}`}>
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "url('/images/backgrounds/page-bg.png')",
            backgroundSize: "cover",
            backgroundAttachment: "scroll",
          }}
        >
          <div
            className="absolute bottom-0 left-0 w-full h-1/3"
            style={{
              background:
                "linear-gradient(to top, rgba(79, 70, 229, 1), transparent)",
            }}
          ></div>
          {isDarkMode && <div className="absolute inset-0 bg-black/40" />}
        </div>
        <div className="relative z-10">
          <Navbar
            links={links}
            activeLink="/problem-management"
            actions={actions}
            isDarkMode={isDarkMode}
          />
          <div className="flex flex-col items-center justify-center min-h-[400px]">
            <p className={`text-center ${isDarkMode ? "text-red-400" : "text-red-500"}`}>
              Terjadi kesalahan: {error}
            </p>
            <button
              onClick={handleBack}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-indigo-500 text-white rounded-full hover:bg-indigo-600"
            >
              <ArrowLeft size={16} />
              Kembali ke List
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative font-sans min-h-screen transition-colors duration-500 ${isDarkMode ? "bg-gray-950 text-gray-300" : "bg-white text-gray-900"}`}>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "cover",
          backgroundAttachment: "scroll",
        }}
      >
        <div
          className="absolute bottom-0 left-0 w-full h-1/3"
          style={{
            background:
              "linear-gradient(to top, rgba(79, 70, 229, 1), transparent)",
          }}
        ></div>
        {isDarkMode && <div className="absolute inset-0 bg-black/40" />}
      </div>

      <div className="relative z-10">
        <Navbar
          links={links}
          activeLink="/problem-management"
          actions={actions}
          isDarkMode={isDarkMode}
        />
        <main className="container mx-auto px-4 pt-6 pb-12">
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={handleBack}
              className={`inline-flex items-center gap-2 font-medium ${isDarkMode ? "text-indigo-400 hover:text-indigo-300" : "text-indigo-600 hover:text-indigo-800"}`}
            >
              <ArrowLeft size={20} />
              Kembali
            </button>
            <h1 className={`text-5xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
              {isViewMode ? "Detail Problem" : "Tambah Problem"}
            </h1>
            <div className="w-24"></div>
          </div>

          {isViewMode && problemData ? (
            <div className={`max-w-7xl mx-auto p-8 rounded-2xl shadow-lg border-2 border-indigo-500 ${isDarkMode ? "bg-gray-900/80 backdrop-blur-sm" : "bg-white/80 backdrop-blur-sm"}`}>
              <div className="space-y-8">
                {/* Header Info */}
                <section>
                  <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                    Informasi Umum
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <FormInput
                      id="problem-code"
                      label="Kode Problem"
                      value={problemData.problem_code || ""}
                      readOnly
                      isDarkMode={isDarkMode}
                    />
                    <FormInput
                      id="problem-title"
                      label="Judul Problem"
                      value={problemData.problem_title || ""}
                      readOnly
                      isDarkMode={isDarkMode}
                    />
                    <div className="text-center">
                      <label className={`block text-sm font-medium mb-1 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                        Status
                      </label>
                      <span className={getStatusClass(problemData.status, "solid")}>
                        {problemData.status}
                      </span>
                    </div>
                    <FormInput
                      id="tanggal-dibuat"
                      label="Tanggal Dibuat"
                      value={formatDateTime(problemData.tanggal_dibuat)}
                      readOnly
                      isDarkMode={isDarkMode}
                    />
                  </div>
                </section>

                {/* Tickets/Incidents Table */}
                <section className={`pt-8 border-t ${isDarkMode ? "border-gray-700" : "border-gray-300"}`}>
                  <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                    <FileText size={20} className="inline-block mr-2" />
                    Insiden Terkait ({problemData.total_tickets || 0})
                  </h2>
                  {problemData.tickets && problemData.tickets.length > 0 ? (
                    <div className={`overflow-x-auto rounded-lg shadow-md border ${isDarkMode ? "border-indigo-700 bg-gray-800" : "border-indigo-500"}`}>
                      <table className={`min-w-full border-collapse ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
                        <thead className={isDarkMode ? "bg-indigo-800" : "bg-indigo-500"}>
                          <tr>
                            <th className={`px-4 py-2 text-left text-sm font-semibold text-white uppercase tracking-wider border-b ${isDarkMode ? "border-indigo-700" : "border-indigo-300"}`}>
                              Tanggal Insiden
                            </th>
                            <th className={`px-4 py-2 text-left text-sm font-semibold text-white uppercase tracking-wider border-b border-l ${isDarkMode ? "border-indigo-700" : "border-indigo-300"}`}>
                              Unit/OPD
                            </th>
                            <th className={`px-4 py-2 text-left text-sm font-semibold text-white uppercase tracking-wider border-b border-l ${isDarkMode ? "border-indigo-700" : "border-indigo-300"}`}>
                              Kategori Insiden
                            </th>
                            <th className={`px-4 py-2 text-left text-sm font-semibold text-white uppercase tracking-wider border-b border-l ${isDarkMode ? "border-indigo-700" : "border-indigo-300"}`}>
                              Aset
                            </th>
                            <th className={`px-4 py-2 text-left text-sm font-semibold text-white uppercase tracking-wider border-b border-l ${isDarkMode ? "border-indigo-700" : "border-indigo-300"}`}>
                              Prioritas
                            </th>
                            <th className={`px-4 py-2 text-left text-sm font-semibold text-white uppercase tracking-wider border-b border-l ${isDarkMode ? "border-indigo-700" : "border-indigo-300"}`}>
                              Status Changed
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {problemData.tickets.map((ticket, index) => (
                            <tr
                              key={ticket.id_incident}
                              className={isDarkMode ? (index % 2 === 0 ? "bg-gray-800" : "bg-gray-700") : (index % 2 === 0 ? "bg-white" : "bg-gray-50")}
                            >
                              <td className={`px-4 py-2 text-sm border-t ${isDarkMode ? "text-gray-300 border-indigo-700" : "text-gray-600 border-indigo-200"}`}>
                                {formatDate(ticket.date_incident)}
                              </td>
                              <td className={`px-4 py-2 text-sm border-t border-l ${isDarkMode ? "text-gray-300 border-indigo-700" : "text-gray-600 border-indigo-200"}`}>
                                {ticket.department_ticket}
                              </td>
                              <td className={`px-4 py-2 text-sm border-t border-l ${isDarkMode ? "text-gray-300 border-indigo-700" : "text-gray-600 border-indigo-200"}`}>
                                {ticket.category_incident}
                              </td>
                              <td className={`px-4 py-2 text-sm border-t border-l ${isDarkMode ? "text-gray-300 border-indigo-700" : "text-gray-600 border-indigo-200"}`}>
                                {ticket.assets && ticket.assets.length > 0
                                  ? ticket.assets.map((a) => a.name).join(", ")
                                  : "-"}
                              </td>
                              <td className={`px-4 py-2 text-sm border-t border-l ${isDarkMode ? "border-indigo-700" : "border-indigo-200"}`}>
                                <span
                                  className={getPriorityClass(ticket.priority_level_incident)}
                                >
                                  {ticket.priority_level_incident}
                                </span>
                              </td>
                              <td className={`px-4 py-2 text-sm border-t border-l ${isDarkMode ? "text-gray-300 border-indigo-700" : "text-gray-600 border-indigo-200"}`}>
                                {ticket.status_changed}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className={`italic ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                      Tidak ada insiden terkait.
                    </p>
                  )}
                </section>

                {/* Identifikasi Masalah */}
                <section className={`pt-8 border-t ${isDarkMode ? "border-gray-700" : "border-gray-300"}`}>
                  <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                    Identifikasi Masalah (Immediate Cause)
                  </h2>
                  {isEditing ? (
                    <textarea
                      name="immediate_cause"
                      value={editFormData.immediate_cause}
                      onChange={handleFormChange}
                      rows={5}
                      className={`w-full px-4 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        isDarkMode
                          ? "bg-gray-700 border-indigo-600 text-gray-200 placeholder-gray-400"
                          : "bg-white border-indigo-500 text-gray-900 placeholder-gray-500"
                      }`}
                      placeholder="Masukkan identifikasi masalah..."
                    />
                  ) : (
                    <div className={`p-4 rounded-md border min-h-[100px] ${isDarkMode ? "bg-gray-800 border-indigo-700 text-gray-300" : "bg-gray-100 border-indigo-500 text-gray-700"}`}>
                      <p className="whitespace-pre-wrap">
                        {problemData.identifikasi_masalah || "-"}
                      </p>
                    </div>
                  )}
                </section>

                {/* Tindakan Perbaikan & Pencegahan */}
                <section className={`pt-8 border-t ${isDarkMode ? "border-gray-700" : "border-gray-300"}`}>
                  <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                    Tindakan Perbaikan & Pencegahan
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                        Tindakan Perbaikan (Corrective Action)
                      </label>
                      {isEditing ? (
                        <textarea
                          name="corrective_action"
                          value={editFormData.corrective_action}
                          onChange={handleFormChange}
                          rows={4}
                          className={`w-full px-4 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                            isDarkMode
                              ? "bg-gray-700 border-indigo-600 text-gray-200 placeholder-gray-400"
                              : "bg-white border-indigo-500 text-gray-900 placeholder-gray-500"
                          }`}
                          placeholder="Masukkan tindakan perbaikan..."
                        />
                      ) : (
                        <div className={`p-4 rounded-md border min-h-[80px] ${isDarkMode ? "bg-gray-800 border-indigo-700 text-gray-300" : "bg-gray-100 border-indigo-500 text-gray-700"}`}>
                          <p>
                            {problemData.tindakan || "-"}
                          </p>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                        Tindakan Permanen (Permanent Action)
                      </label>
                      {isEditing ? (
                        <textarea
                          name="permanent_action"
                          value={editFormData.permanent_action}
                          onChange={handleFormChange}
                          rows={4}
                          className={`w-full px-4 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                            isDarkMode
                              ? "bg-gray-700 border-indigo-600 text-gray-200 placeholder-gray-400"
                              : "bg-white border-indigo-500 text-gray-900 placeholder-gray-500"
                          }`}
                          placeholder="Masukkan tindakan permanen..."
                        />
                      ) : (
                        <div className={`p-4 rounded-md border min-h-[80px] ${isDarkMode ? "bg-gray-800 border-indigo-700 text-gray-300" : "bg-gray-100 border-indigo-500 text-gray-700"}`}>
                          <p>
                            {problemData.tindakan_permanen || "-"}
                          </p>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                        File Analisis (Attachment Analysis)
                      </label>
                      {isEditing ? (
                        <div>
                          <div className={`flex items-center gap-4 p-4 border-2 border-dashed rounded-lg ${
                            isDarkMode ? "border-gray-600 bg-gray-700" : "border-gray-300 bg-gray-50"
                          }`}>
                            <input
                              type="file"
                              id="attachment_analysis"
                              onChange={handleFileChange}
                              className="hidden"
                              accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                            />
                            <label
                              htmlFor="attachment_analysis"
                              className={`cursor-pointer flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                                isDarkMode
                                  ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                                  : "bg-indigo-500 hover:bg-indigo-600 text-white"
                              }`}
                            >
                              <Upload size={16} />
                              Pilih File
                            </label>
                            <span className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
                              {editFormData.attachment_analysis 
                                ? editFormData.attachment_analysis.name 
                                : problemData?.attachment_analysis 
                                  ? "File sudah ada"
                                  : "Belum ada file"}
                            </span>
                          </div>
                          {problemData?.attachment_analysis && (
                            <a
                              href={problemData.attachment_analysis}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`mt-2 hover:underline inline-flex items-center gap-2 text-sm ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`}
                            >
                              <FileText size={14} />
                              Lihat file saat ini
                            </a>
                          )}
                        </div>
                      ) : (
                        <div className={`p-4 rounded-md border min-h-[80px] ${isDarkMode ? "bg-gray-800 border-indigo-700" : "bg-gray-100 border-indigo-500"}`}>
                          {problemData.attachment_analysis ? (
                            <a
                              href={problemData.attachment_analysis}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`hover:underline inline-flex items-center gap-2 ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`}
                            >
                              <FileText size={16} />
                              Lihat File
                            </a>
                          ) : (
                            <p className={isDarkMode ? "text-gray-400" : "text-gray-500"}>-</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                {/* Rencana Implementasi */}
                <section className={`pt-8 border-t ${isDarkMode ? "border-gray-700" : "border-gray-300"}`}>
                  <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                    Rencana Implementasi (Implementation Plan)
                  </h2>
                  {isEditing ? (
                    <textarea
                      name="implementation_plan"
                      value={editFormData.implementation_plan}
                      onChange={handleFormChange}
                      rows={5}
                      className={`w-full px-4 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        isDarkMode
                          ? "bg-gray-700 border-indigo-600 text-gray-200 placeholder-gray-400"
                          : "bg-white border-indigo-500 text-gray-900 placeholder-gray-500"
                      }`}
                      placeholder="Masukkan rencana implementasi..."
                    />
                  ) : (
                    <div className={`p-4 rounded-md border min-h-[100px] ${isDarkMode ? "bg-gray-800 border-indigo-700 text-gray-300" : "bg-gray-100 border-indigo-500 text-gray-700"}`}>
                      <p className="whitespace-pre-wrap">
                        {problemData.rencana_implementasi || "-"}
                      </p>
                    </div>
                  )}
                </section>

                {/* Action Buttons */}
                <section className={`pt-8 border-t ${isDarkMode ? "border-gray-700" : "border-gray-300"}`}>
                  <div className="flex items-center justify-end gap-4">
                    {!isEditing ? (
                      userRole === "teknisi" && (
                        <button
                          onClick={handleEditClick}
                          className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                            isDarkMode 
                              ? "bg-indigo-600 hover:bg-indigo-700 text-white" 
                              : "bg-indigo-500 hover:bg-indigo-600 text-white"
                          }`}
                        >
                          <Edit size={20} />
                          Edit Problem
                        </button>
                      )
                    ) : (
                      <>
                        <button
                          onClick={handleCancelEdit}
                          disabled={loading}
                          className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                            isDarkMode 
                              ? "bg-gray-700 hover:bg-gray-600 text-gray-200" 
                              : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                          } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                        >
                          <X size={20} />
                          Batal
                        </button>
                        <button
                          onClick={handleSaveProblem}
                          disabled={loading}
                          className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-white transition-colors ${
                            isDarkMode 
                              ? "bg-green-600 hover:bg-green-700" 
                              : "bg-green-500 hover:bg-green-600"
                          } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                        >
                          <Save size={20} />
                          {loading ? "Menyimpan..." : "Simpan Perubahan"}
                        </button>
                      </>
                    )}
                  </div>
                </section>
              </div>
            </div>
          ) : (
            <div className={`max-w-7xl mx-auto p-8 rounded-2xl shadow-lg border-2 border-indigo-500 ${isDarkMode ? "bg-gray-900/80 backdrop-blur-sm" : "bg-white/80 backdrop-blur-sm"}`}>
              <form className="space-y-8">
                <section>
                  <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                    Informasi Umum
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormInput
                      id="judul-problem"
                      label="Judul Problem"
                      placeholder="Masukkan judul problem"
                      isDarkMode={isDarkMode}
                    />
                    <FormInput
                      id="no-problem"
                      label="No Problem/RCA ID"
                      placeholder="Masukkan ID"
                      isDarkMode={isDarkMode}
                    />
                    <FormInput id="tanggal" label="Tanggal" type="date" isDarkMode={isDarkMode} />
                  </div>
                </section>

                <section className={`pt-8 border-t ${isDarkMode ? "border-gray-700" : "border-gray-300"}`}>
                  <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                    Insiden Terkait
                  </h2>
                  <p className={`italic ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                    Insiden akan ditambahkan setelah problem dibuat.
                  </p>
                </section>

                <section className={`pt-8 border-t ${isDarkMode ? "border-gray-700" : "border-gray-300"}`}>
                  <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                    Identifikasi Masalah
                  </h2>
                  <FormTextarea
                    id="deskripsi-masalah"
                    placeholder="Jelaskan masalah secara rinci"
                    isDarkMode={isDarkMode}
                  />
                </section>

                <section className={`pt-8 border-t ${isDarkMode ? "border-gray-700" : "border-gray-300"}`}>
                  <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                    Tindakan Perbaikan & Pencegahan
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormInput
                      id="tindakan-perbaikan"
                      label="Tindakan"
                      placeholder="Masukkan tindakan perbaikan"
                      isDarkMode={isDarkMode}
                    />
                    <FormInput
                      id="tindakan-permanent"
                      label="Tindakan Permanent"
                      placeholder="Masukkan tindakan permanent"
                      isDarkMode={isDarkMode}
                    />
                    <div>
                      <label
                        htmlFor="file-analisis"
                        className={`block text-sm font-medium mb-1 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}
                      >
                        File Analisis
                      </label>
                      <div className={`mt-1 flex justify-center px-2 py-2 border-2 border-dashed rounded-md ${isDarkMode ? "border-indigo-700 bg-gray-800" : "border-indigo-300"}`}>
                        <div className="text-center">
                          <label
                            htmlFor="file-analisis"
                            className={`relative cursor-pointer rounded-md font-medium focus-within:outline-none flex items-center gap-2 ${isDarkMode ? "bg-gray-800 text-indigo-400 hover:text-indigo-300" : "bg-white text-indigo-600 hover:text-indigo-500"}`}
                          >
                            <Upload className={`h-5 w-5 ${isDarkMode ? "text-gray-500" : "text-gray-400"}`} />
                            <span className="text-sm">Unggah file</span>
                            <input
                              id="file-analisis"
                              name="file-analisis"
                              type="file"
                              className="sr-only"
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                <section className={`pt-8 border-t ${isDarkMode ? "border-gray-700" : "border-gray-300"}`}>
                  <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                    Rencana Implementasi
                  </h2>
                  <FormTextarea
                    id="rencana-implementasi"
                    placeholder="Jelaskan rencana implementasi"
                    isDarkMode={isDarkMode}
                  />
                </section>

                <div className={`flex justify-end pt-8 border-t ${isDarkMode ? "border-gray-700" : "border-gray-300"}`}>
                  <button
                    type="button"
                    onClick={handleBack}
                    className={`py-2 px-4 border rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${isDarkMode ? "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700" : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"}`}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
