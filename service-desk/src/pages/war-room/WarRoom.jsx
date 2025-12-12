import React, { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import {
  DEFAULT_LAYOUT,
  getNavbarVariant,
} from "../../data/navbarVariants.jsx";
import { resolveLayoutFromRole } from "../../data/roleLayoutMap.js";
import {
  PlusCircle,
  Trash2,
  Clock,
  Link as LinkIcon,
  Users,
  ArrowLeft,
  ExternalLink,
  Edit,
  Save,
  X,
  CheckCircle,
} from "lucide-react";
import { useLogout } from "../../hooks/useLogout.js";
import {
  getWarRoomDetail,
  updateWarRoomData,
  getWarRoomParticipants,
  addSuperTechnician,
  activateWarRoom,
  deleteParticipants,
} from "../../services/warRoomService.js";
import { getStatusClass } from "../../utils/statusColors.js";
import ConfirmDeletePopup from "../../components/ui/ConfirmDeletePopup.jsx";

const FormInput = ({ label, id, readOnly, isDarkMode = false, ...props }) => (
  <div>
    {label && (
      <label
        htmlFor={id}
        className={`block text-sm font-medium mb-1 ${
          isDarkMode ? "text-indigo-300" : "text-indigo-500"
        }`}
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

const FormTextarea = ({
  label,
  id,
  readOnly,
  isDarkMode = false,
  ...props
}) => (
  <div>
    <label
      htmlFor={id}
      className={`block text-sm font-medium mb-1 ${
        isDarkMode ? "text-indigo-300" : "text-indigo-500"
      }`}
    >
      {label}
    </label>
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

const formatDate = (value) =>
  new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function WarRoom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isViewMode = Boolean(id);

  const [participants, setParticipants] = useState([""]);
  const [layoutKey, setLayoutKey] = useState(DEFAULT_LAYOUT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [warRoomData, setWarRoomData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [editFormData, setEditFormData] = useState({
    problems: "",
    link_meet: "",
    documentation: "",
    superTechnician: "",
  });
  const [availableTechnicians, setAvailableTechnicians] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [participantToDelete, setParticipantToDelete] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  });

  const handleLogout = useLogout();

  useEffect(() => {
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const toggleDarkMode = React.useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  useEffect(() => {
    const storedRole = localStorage.getItem("user_role");
    setLayoutKey(resolveLayoutFromRole(storedRole));
    setUserRole(storedRole || "");
  }, []);

  useEffect(() => {
    if (isViewMode && id) {
      const fetchDetail = async () => {
        try {
          setLoading(true);
          const response = await getWarRoomDetail(id);
          setWarRoomData(response.data);
        } catch (err) {
          setError(err.message || "Gagal memuat detail War Room.");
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

  const handleAddParticipant = () => {
    setParticipants([...participants, ""]);
  };

  const handleParticipantChange = (index, value) => {
    const newParticipants = [...participants];
    newParticipants[index] = value;
    setParticipants(newParticipants);
  };

  const handleRemoveParticipant = (index) => {
    if (participants.length > 1) {
      const newParticipants = participants.filter((_, i) => i !== index);
      setParticipants(newParticipants);
    }
  };

  const handleBack = () => {
    navigate("/war-room");
  };

  const handleEditClick = async () => {
    setIsEditing(true);
    
    // Get current Admin Kota from participants
    const adminKotaParticipant = warRoomData?.war_room_participants?.find(
      (p) => p.participant_status === "Admin Diskominfo"
    );
    const currentAdminKotaId = adminKotaParticipant?.user?.id || adminKotaParticipant?.user_id || "";
    
    // Populate form data
    setEditFormData({
      problems: warRoomData?.problems || "",
      link_meet: warRoomData?.link_meet || "",
      documentation: warRoomData?.documentation || "",
      superTechnician: warRoomData?.super_teknisi_id || "",
      adminKota: currentAdminKotaId,
    });

    // Fetch participants for admin_opd and admin_diskominfo
    if (userRole === "admin_opd" || userRole === "admin_diskominfo") {
      try {
        const response = await getWarRoomParticipants();
        setAvailableTechnicians(response.data || []);
      } catch (error) {
        console.error("Error fetching participants:", error);
      }
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditFormData({
      problems: "",
      link_meet: "",
      documentation: "",
      superTechnician: "",
      adminKota: "",
    });
  };

  const handleDeleteClick = (participantUserId, participantName) => {
    setParticipantToDelete({ userId: participantUserId, name: participantName });
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!participantToDelete) return;
    
    try {
      setLoading(true);
      await deleteParticipants(id, [participantToDelete.userId]);
      
      // Refresh war room data
      const response = await getWarRoomDetail(id);
      setWarRoomData(response.data);
      setError(null);
      setShowDeleteConfirm(false);
      setParticipantToDelete(null);
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Gagal menghapus partisipan";
      setError(errorMsg);
      setShowDeleteConfirm(false);
      setParticipantToDelete(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
    setParticipantToDelete(null);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveWarRoom = async () => {
    try {
      setLoading(true);
      setError(null);

      if (userRole === "admin_opd") {
        // Admin OPD must add Admin Kota first, then edit problems and link_meet
        // Validate inputs
        if (!editFormData.problems || !editFormData.problems.trim()) {
          setError("Kendala/Problems tidak boleh kosong");
          setLoading(false);
          return;
        }
        if (!editFormData.link_meet || !editFormData.link_meet.trim()) {
          setError("Link Meeting tidak boleh kosong");
          setLoading(false);
          return;
        }

        // Check if Admin Kota already exists
        const hasAdminKota = warRoomData.war_room_participants?.some(
          (p) => p.participant_status === "Admin Diskominfo"
        );

        // Only send superAdmin if adminKota is selected and not already exists
        const data = {
          war_room_id: id,
          warRoomData: {
            problems: editFormData.problems.trim(),
            link_meet: editFormData.link_meet.trim(),
          },
        };

        // Add superAdmin only if not already exists and user selected one
        if (!hasAdminKota && editFormData.adminKota) {
          data.superAdmin = editFormData.adminKota;
        } else if (hasAdminKota && editFormData.adminKota && editFormData.adminKota !== warRoomData.war_room_participants?.find(p => p.participant_status === "Admin Diskominfo")?.user?.id) {
          // If different admin selected, update it
          data.superAdmin = editFormData.adminKota;
        } else if (hasAdminKota) {
          // Keep existing admin kota
          const existingAdmin = warRoomData.war_room_participants?.find(
            (p) => p.participant_status === "Admin Diskominfo"
          );
          data.superAdmin = existingAdmin?.user?.id || existingAdmin?.user_id;
        }

        await updateWarRoomData(id, data);
      } else if (userRole === "admin_diskominfo") {
        // Admin Kota adds super technician
        if (!editFormData.superTechnician) {
          setError("Pilih Super Teknisi terlebih dahulu");
          setLoading(false);
          return;
        }

        await addSuperTechnician(id, editFormData.superTechnician);
      } else if (userRole === "kasi") {
        // Kasi edits documentation and changes status to selesai
        if (!editFormData.documentation || !editFormData.documentation.trim()) {
          setError("Dokumentasi/Notulensi tidak boleh kosong");
          setLoading(false);
          return;
        }

        // Get superAdmin ID from Admin Diskominfo participant (if available)
        const adminKotaParticipant = warRoomData?.war_room_participants?.find(
          (p) => p.participant_status === "Admin Diskominfo"
        );
        const superAdminId = adminKotaParticipant?.user?.id || 
                            adminKotaParticipant?.user_id || 
                            adminKotaParticipant?.id;

        const data = {
          war_room_id: id,
          warRoomData: {
            documentation: editFormData.documentation.trim(),
          },
          war_room_status: "selesai",
        };

        // Add superAdmin only if found (optional for documentation update)
        if (superAdminId) {
          data.superAdmin = superAdminId;
        }

        await updateWarRoomData(id, data);
      }

      // Refresh war room data
      const response = await getWarRoomDetail(id);
      setWarRoomData(response.data);
      setIsEditing(false);
      setError(null);
    } catch (error) {
      console.error("Error updating war room:", error);
      const errorMsg = error.response?.data?.message || error.message || "Gagal menyimpan perubahan";
      const errorDetail = error.response?.data?.error || "";
      setError(`${errorMsg}${errorDetail ? `: ${errorDetail}` : ""}`);
    } finally {
      setLoading(false);
    }
  };

  const handleActivateWarRoom = async () => {
    try {
      setLoading(true);
      await activateWarRoom(id);
      // Refresh war room data
      const response = await getWarRoomDetail(id);
      setWarRoomData(response.data);
    } catch (error) {
      console.error("Error activating war room:", error);
      setError(error.message || "Gagal mengaktifkan war room");
    } finally {
      setLoading(false);
    }
  };

  // Determine if user can edit based on role and conditions
  const canEdit = () => {
    if (!warRoomData) return false;

    if (userRole === "admin_opd") {
      // Check if status is pending
      const isPending = warRoomData.war_room_status?.toLowerCase() === "pending";
      
      // Check if Admin Diskominfo already added
      const hasAdminKota = warRoomData.war_room_participants?.some(
        (p) => p.participant_status === "Admin Diskominfo"
      );
      
      // Can edit only if status is pending AND (problems OR link_meet OR admin diskominfo is not filled yet)
      return isPending && (!warRoomData.problems || !warRoomData.link_meet || !hasAdminKota);
    } else if (userRole === "admin_diskominfo") {
      // Can add super technician if not yet added
      return !warRoomData.super_teknisi_id;
    } else if (userRole === "kasi") {
      // Can edit documentation if war room is active and not yet selesai
      const status = warRoomData.war_room_status?.toLowerCase();
      return status === "aktif";
    }
    return false;
  };

  const canActivate = () => {
    if (!warRoomData || userRole !== "admin_opd") return false;
    
    // Check if status is already aktif or selesai (case insensitive)
    const status = warRoomData.war_room_status?.toLowerCase();
    if (status === "aktif" || status === "selesai") {
      return false;
    }
    
    // Check if Admin Kota is assigned
    const hasAdminKota = warRoomData.war_room_participants?.some(
      (p) => p.participant_status === "Admin Diskominfo"
    );
    
    // Can activate if Admin Kota assigned, problems and link_meet are filled
    return (
      hasAdminKota &&
      warRoomData.problems &&
      warRoomData.link_meet
    );
  };

  if (loading) {
    return (
      <div
        className={`relative font-sans min-h-screen transition-colors duration-500 ${
          isDarkMode ? "bg-gray-950" : "bg-gray-100"
        }`}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "url('/images/backgrounds/page-bg.png')",
            backgroundSize: "cover",
            backgroundAttachment: "scroll",
          }}
        >
          {isDarkMode && <div className="absolute inset-0 bg-black/40" />}
          <div
            className="absolute bottom-0 left-0 w-full h-1/3"
            style={{
              background:
                "linear-gradient(to top, rgba(79, 70, 229, 1), transparent)",
            }}
          ></div>
        </div>
        <div className="relative z-10">
          <Navbar
            links={links}
            activeLink="/war-room"
            actions={actions}
            isDarkMode={isDarkMode}
          />
          <div
            className={`flex flex-col items-center justify-center min-h-[400px] ${
              isDarkMode ? "text-gray-400" : "text-gray-500"
            }`}
          >
            <div
              className={`mx-auto h-8 w-8 animate-spin rounded-full border-4 ${
                isDarkMode
                  ? "border-indigo-800 border-t-indigo-400"
                  : "border-indigo-200 border-t-indigo-500"
              }`}
            ></div>
            <p className="mt-2">Memuat detail War Room...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`relative font-sans min-h-screen transition-colors duration-500 ${
          isDarkMode ? "bg-gray-950" : "bg-gray-100"
        }`}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "url('/images/backgrounds/page-bg.png')",
            backgroundSize: "cover",
            backgroundAttachment: "scroll",
          }}
        >
          {isDarkMode && <div className="absolute inset-0 bg-black/40" />}
          <div
            className="absolute bottom-0 left-0 w-full h-1/3"
            style={{
              background:
                "linear-gradient(to top, rgba(79, 70, 229, 1), transparent)",
            }}
          ></div>
        </div>
        <div className="relative z-10">
          <Navbar
            links={links}
            activeLink="/war-room"
            actions={actions}
            isDarkMode={isDarkMode}
          />
          <div className="flex flex-col items-center justify-center min-h-[400px]">
            <p
              className={`text-center ${
                isDarkMode ? "text-red-400" : "text-red-500"
              }`}
            >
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
    <div
      className={`relative font-sans min-h-screen transition-colors duration-500 ${
        isDarkMode ? "bg-gray-950 text-gray-300" : "bg-gray-100 text-gray-900"
      }`}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "cover",
          backgroundAttachment: "scroll",
        }}
      >
        {isDarkMode && <div className="absolute inset-0 bg-black/40" />}
        <div
          className="absolute bottom-0 left-0 w-full h-1/3"
          style={{
            background:
              "linear-gradient(to top, rgba(79, 70, 229, 1), transparent)",
          }}
        ></div>
      </div>

      <div className="relative z-10">
        <Navbar
          links={links}
          activeLink="/war-room"
          actions={actions}
          isDarkMode={isDarkMode}
        />

        <main className="container mx-auto px-4 pt-6 pb-12">
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={handleBack}
              className={`inline-flex items-center gap-2 font-medium ${
                isDarkMode
                  ? "text-indigo-400 hover:text-indigo-300"
                  : "text-indigo-600 hover:text-indigo-800"
              }`}
            >
              <ArrowLeft size={20} />
              Kembali
            </button>
            <h1
              className={`text-5xl font-bold ${
                isDarkMode ? "text-indigo-300" : "text-indigo-500"
              }`}
            >
              {isViewMode ? "Detail War Room" : "Tambah War Room"}
            </h1>
            <div className="w-24"></div>
          </div>

          {isViewMode && warRoomData ? (
            <div
              className={`max-w-full mx-auto backdrop-blur-sm p-8 rounded-2xl shadow-lg border-2 ${
                isDarkMode
                  ? "bg-gray-900/80 border-indigo-700"
                  : "bg-white/80 border-indigo-500"
              }`}
            >
              <div className="space-y-8">
                {/* Header Info */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <FormInput
                    id="code-ticket"
                    label="ID Tiket"
                    value={warRoomData.ticket?.code_ticket || ""}
                    readOnly
                    isDarkMode={isDarkMode}
                  />
                  <FormInput
                    id="pic"
                    label="PIC / Moderator"
                    value={
                      warRoomData.war_room_participants?.find(
                        (p) => p.participant_status === "PIC"
                      )?.user?.name || "-"
                    }
                    readOnly
                    isDarkMode={isDarkMode}
                  />
                  <div className="text-center">
                    <label
                      className={`block text-sm font-medium mb-1 ${
                        isDarkMode ? "text-indigo-300" : "text-indigo-500"
                      }`}
                    >
                      Status
                    </label>
                    <span
                      className={getStatusClass(
                        warRoomData.war_room_status,
                        "solid"
                      )}
                    >
                      {warRoomData.war_room_status}
                    </span>
                  </div>
                  <FormInput
                    id="created-at"
                    label="Dibuat Pada"
                    value={formatDate(warRoomData.room_created_at)}
                    readOnly
                    isDarkMode={isDarkMode}
                  />
                </div>

                {/* Participants & Link Meeting */}
                <div
                  className={`grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t ${
                    isDarkMode ? "border-gray-700" : "border-gray-300"
                  }`}
                >
                  {/* Participants */}
                  <div>
                    <label
                      className={`block text-sm font-medium mb-1 ${
                        isDarkMode ? "text-indigo-300" : "text-indigo-500"
                      }`}
                    >
                      <Users size={16} className="inline-block mr-2" />
                      Partisipan (
                      {warRoomData.war_room_participants?.filter(
                        (p) => p.participant_status !== "PIC"
                      )?.length || 0}
                      )
                    </label>

                    <div className="space-y-2">
                      {/* Existing Participants */}
                      {warRoomData.war_room_participants
                        ?.filter((p) => p.participant_status !== "PIC")
                        ?.map((participant, index) => {
                          const participantId = participant.id || participant.war_room_participant_id || participant.participant_id;
                          const participantUserId = participant.user_id || participant.userId || participant.user?.id || participant.user?.user_id;
                          const participantName = participant.user?.name || "Unknown";
                          
                          return (
                            <div key={participantId || index} className="flex items-end gap-2">
                              <div className="grid grid-cols-2 gap-2 flex-1">
                                <FormInput
                                  id={`participant-name-${participantId || index}`}
                                  label={index === 0 ? "Nama" : ""}
                                  value={participantName}
                                  readOnly
                                  isDarkMode={isDarkMode}
                                />
                                <FormInput
                                  id={`participant-status-${participantId || index}`}
                                  label={index === 0 ? "Status" : ""}
                                  value={participant.participant_status || "-"}
                                  readOnly
                                  isDarkMode={isDarkMode}
                                />
                              </div>
                              {isEditing && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteClick(participantUserId, participantName)}
                                  disabled={loading}
                                  className={`p-2 rounded-md transition-colors ${
                                    loading
                                      ? "opacity-50 cursor-not-allowed"
                                      : ""
                                  } ${
                                    isDarkMode
                                      ? "text-gray-400 hover:text-red-400 hover:bg-gray-800"
                                      : "text-gray-500 hover:text-red-500 hover:bg-gray-100"
                                  }`}
                                  title="Hapus partisipan"
                                >
                                  <Trash2 size={18} />
                                </button>
                              )}
                            </div>
                          );
                        })}

                      {/* Add Admin Diskominfo - for admin_opd in edit mode */}
                      {isEditing && userRole === "admin_opd" && (
                        <div className="grid grid-cols-2 gap-2 mt-3">
                          <div className="col-span-2">
                            <label
                              className={`block text-xs font-medium mb-1 ${
                                isDarkMode ? "text-indigo-300" : "text-indigo-500"
                              }`}
                            >
                              Admin Diskominfo {warRoomData.war_room_participants?.some(p => p.participant_status === "Admin Diskominfo") && "(Sudah ditambahkan)"}
                            </label>
                            <select
                              name="adminKota"
                              value={editFormData.adminKota}
                              onChange={handleFormChange}
                              className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                                isDarkMode
                                  ? "bg-gray-800 border-indigo-700 text-white"
                                  : "bg-white border-indigo-500"
                              }`}
                            >
                              <option value="">
                                {warRoomData.war_room_participants?.some(p => p.participant_status === "Admin Diskominfo") 
                                  ? "Ganti Admin Diskominfo (Opsional)" 
                                  : "Pilih Admin Diskominfo (Opsional)"}
                              </option>
                              {availableTechnicians.map((admin, index) => {
                                const adminId =
                                  admin.id || admin.user_id || admin.userId;
                                return (
                                  <option key={adminId || index} value={adminId}>
                                    {admin.name} - {admin.email}
                                  </option>
                                );
                              })}
                            </select>
                          </div>
                        </div>
                      )}

                      {/* Add Super Teknisi - for admin_diskominfo in edit mode */}
                      {isEditing && userRole === "admin_diskominfo" && (
                        <div className="grid grid-cols-2 gap-2 mt-3">
                          <div className="col-span-2">
                            <label
                              className={`block text-xs font-medium mb-1 ${
                                isDarkMode ? "text-indigo-300" : "text-indigo-500"
                              }`}
                            >
                              Super Teknisi
                            </label>
                            <select
                              name="superTechnician"
                              value={editFormData.superTechnician}
                              onChange={handleFormChange}
                              className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                                isDarkMode
                                  ? "bg-gray-800 border-indigo-700 text-white"
                                  : "bg-white border-indigo-500"
                              }`}
                            >
                              <option value="">Pilih Super Teknisi</option>
                              {availableTechnicians.map((tech, index) => {
                                const techId =
                                  tech.id || tech.user_id || tech.userId;
                                return (
                                  <option key={techId || index} value={techId}>
                                    {tech.name} - {tech.email}
                                  </option>
                                );
                              })}
                            </select>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Link Meeting */}
                  <div>
                    <label
                      className={`block text-sm font-medium mb-1 ${
                        isDarkMode ? "text-indigo-300" : "text-indigo-500"
                      }`}
                    >
                      <LinkIcon size={16} className="inline-block mr-2" />
                      Link Meeting
                    </label>
                    {isEditing && userRole === "admin_opd" ? (
                      <input
                        type="text"
                        name="link_meet"
                        value={editFormData.link_meet}
                        onChange={handleFormChange}
                        placeholder="https://meet.google.com/..."
                        className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                          isDarkMode
                            ? "bg-gray-800 border-indigo-700 text-white placeholder-gray-500"
                            : "bg-white border-indigo-500 placeholder-gray-400"
                        }`}
                      />
                    ) : (
                      <div
                        className={`block w-full px-3 py-2 border rounded-md shadow-sm sm:text-sm ${
                          isDarkMode
                            ? "bg-gray-800 border-indigo-700"
                            : "bg-gray-100 border-indigo-500"
                        }`}
                      >
                        {warRoomData.link_meet ? (
                          <a
                            href={warRoomData.link_meet}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-2 underline ${
                              isDarkMode
                                ? "text-indigo-400 hover:text-indigo-300"
                                : "text-indigo-600 hover:text-indigo-800"
                            }`}
                          >
                            {warRoomData.link_meet}
                            <ExternalLink size={16} />
                          </a>
                        ) : (
                          <p
                            className={
                              isDarkMode ? "text-gray-500" : "text-gray-500"
                            }
                          >
                            -
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Problems & Documentation */}
                <div
                  className={`grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t ${
                    isDarkMode ? "border-gray-700" : "border-gray-300"
                  }`}
                >
                  <div>
                    <label
                      className={`block text-sm font-medium mb-2 ${
                        isDarkMode ? "text-indigo-300" : "text-indigo-500"
                      }`}
                    >
                      Kendala / Problems
                    </label>
                    {isEditing && userRole === "admin_opd" ? (
                      <textarea
                        name="problems"
                        value={editFormData.problems}
                        onChange={handleFormChange}
                        rows={6}
                        placeholder="Jelaskan kendala yang dihadapi..."
                        className={`w-full px-4 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                          isDarkMode
                            ? "bg-gray-700 border-indigo-600 text-gray-200 placeholder-gray-400"
                            : "bg-white border-indigo-500 text-gray-900 placeholder-gray-500"
                        }`}
                      />
                    ) : (
                      <div
                        className={`p-4 rounded-md border min-h-[150px] ${
                          isDarkMode
                            ? "bg-gray-800 border-indigo-700"
                            : "bg-gray-100 border-indigo-500"
                        }`}
                      >
                        <p
                          className={`whitespace-pre-wrap ${
                            isDarkMode ? "text-gray-300" : "text-gray-700"
                          }`}
                        >
                          {warRoomData.problems || "-"}
                        </p>
                      </div>
                    )}
                  </div>
                  <div>
                    <label
                      className={`block text-sm font-medium mb-2 ${
                        isDarkMode ? "text-indigo-300" : "text-indigo-500"
                      }`}
                    >
                      Dokumentasi / Notulensi
                    </label>
                    {isEditing && userRole === "kasi" ? (
                      <textarea
                        name="documentation"
                        value={editFormData.documentation}
                        onChange={handleFormChange}
                        rows={6}
                        placeholder="Tulis dokumentasi dan notulensi war room..."
                        className={`w-full px-4 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                          isDarkMode
                            ? "bg-gray-700 border-indigo-600 text-gray-200 placeholder-gray-400"
                            : "bg-white border-indigo-500 text-gray-900 placeholder-gray-500"
                        }`}
                      />
                    ) : (
                      <div
                        className={`p-4 rounded-md border min-h-[150px] ${
                          isDarkMode
                            ? "bg-gray-800 border-indigo-700"
                            : "bg-gray-100 border-indigo-500"
                        }`}
                      >
                        <p
                          className={`whitespace-pre-wrap ${
                            isDarkMode ? "text-gray-300" : "text-gray-700"
                          }`}
                        >
                          {warRoomData.documentation || "-"}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <div
                    className={`p-4 rounded-lg border ${
                      isDarkMode
                        ? "bg-red-900/30 border-red-700 text-red-300"
                        : "bg-red-50 border-red-300 text-red-800"
                    }`}
                  >
                    <p className="text-sm">{error}</p>
                  </div>
                )}

                {/* Action Buttons */}
                <div
                  className={`pt-6 border-t ${
                    isDarkMode ? "border-gray-700" : "border-gray-300"
                  }`}
                >
                  <div className="flex items-center justify-end gap-4">
                    {!isEditing && canEdit() && (
                      <button
                        onClick={handleEditClick}
                        className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                          isDarkMode
                            ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                            : "bg-indigo-500 hover:bg-indigo-600 text-white"
                        }`}
                      >
                        <Edit size={20} />
                        Edit War Room
                      </button>
                    )}

                    {!isEditing && canActivate() && (
                      <button
                        onClick={handleActivateWarRoom}
                        disabled={loading}
                        className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-white transition-colors ${
                          isDarkMode
                            ? "bg-green-600 hover:bg-green-700"
                            : "bg-green-500 hover:bg-green-600"
                        } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        <CheckCircle size={20} />
                        {loading ? "Mengaktifkan..." : "Aktifkan War Room"}
                      </button>
                    )}

                    {isEditing && (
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
                          onClick={handleSaveWarRoom}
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
                </div>
              </div>
            </div>
          ) : (
            <div
              className={`max-w-full mx-auto backdrop-blur-sm p-8 rounded-2xl shadow-lg border-2 ${
                isDarkMode
                  ? "bg-gray-900/80 border-indigo-700"
                  : "bg-white/80 border-indigo-500"
              }`}
            >
              <form className="space-y-8">
                {/* Section 1: Top Fields */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-1">
                    <FormInput
                      id="ticket-id"
                      label="ID Tiket"
                      placeholder="Masukkan ID Tiket"
                      isDarkMode={isDarkMode}
                    />
                  </div>
                  <div className="md:col-span-1">
                    <FormInput
                      id="pic"
                      label="PIC / Moderator"
                      placeholder="Masukkan nama PIC atau moderator"
                      isDarkMode={isDarkMode}
                    />
                  </div>
                  <div className="md:col-span-1">
                    <div>
                      <label
                        className={`block text-sm font-medium mb-1 ${
                          isDarkMode ? "text-indigo-300" : "text-indigo-500"
                        }`}
                      >
                        <Clock size={16} className="inline-block mr-2" />
                        Waktu Dimulai
                      </label>
                      <input
                        type="datetime-local"
                        className={`block w-auto px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                          isDarkMode
                            ? "bg-gray-800 border-indigo-700 text-white"
                            : "bg-white border-indigo-500"
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Participants & Comms */}
                <div
                  className={`grid grid-cols-1 md:grid-cols-2 gap-6 pt-8 border-t ${
                    isDarkMode ? "border-gray-700" : "border-gray-300"
                  }`}
                >
                  <div>
                    <label
                      className={`block text-sm font-medium mb-2 ${
                        isDarkMode ? "text-indigo-300" : "text-indigo-500"
                      }`}
                    >
                      <Users size={16} className="inline-block mr-2" />
                      Partisipan Tim
                    </label>
                    <div className="space-y-2">
                      {participants.map((participant, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={participant}
                            onChange={(e) =>
                              handleParticipantChange(index, e.target.value)
                            }
                            placeholder={`Partisipan ${index + 1}`}
                            className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                              isDarkMode
                                ? "bg-gray-800 border-indigo-700 text-white placeholder-gray-500"
                                : "bg-white border-indigo-500 placeholder-gray-400"
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveParticipant(index)}
                            className={`hover:text-red-500 ${
                              participants.length === 1
                                ? "cursor-not-allowed opacity-50"
                                : ""
                            } ${
                              isDarkMode ? "text-gray-500" : "text-gray-400"
                            }`}
                            disabled={participants.length === 1}
                          >
                            <Trash2 size={20} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handleAddParticipant}
                      className={`mt-2 inline-flex items-center text-sm font-medium ${
                        isDarkMode
                          ? "text-indigo-400 hover:text-indigo-300"
                          : "text-indigo-600 hover:text-indigo-800"
                      }`}
                    >
                      <PlusCircle size={16} className="mr-1" />
                      Tambah Partisipan
                    </button>
                  </div>
                  <div>
                    <label
                      htmlFor="gmeet-link"
                      className={`block text-sm font-medium mb-2 ${
                        isDarkMode ? "text-indigo-300" : "text-indigo-500"
                      }`}
                    >
                      <LinkIcon size={16} className="inline-block mr-2" />
                      Link G-Meet
                    </label>
                    <input
                      id="gmeet-link"
                      type="url"
                      placeholder="https://meet.google.com/..."
                      className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                        isDarkMode
                          ? "bg-gray-800 border-indigo-700 text-white placeholder-gray-500"
                          : "bg-white border-indigo-500 placeholder-gray-400"
                      }`}
                    />
                  </div>
                </div>

                {/* Section 3: Text Areas */}
                <div
                  className={`grid grid-cols-1 md:grid-cols-2 gap-6 pt-8 border-t ${
                    isDarkMode ? "border-gray-700" : "border-gray-300"
                  }`}
                >
                  <FormTextarea
                    id="kendala"
                    label="Kendala"
                    placeholder="Jelaskan kendala yang dihadapi"
                    rows={10}
                    isDarkMode={isDarkMode}
                  />
                  <FormTextarea
                    id="notulensi"
                    label="Notulensi"
                    placeholder="Tuliskan hasil diskusi atau notulensi"
                    rows={10}
                    isDarkMode={isDarkMode}
                  />
                </div>

                {/* Section 4: Buttons */}
                <div
                  className={`mt-8 pt-8 border-t ${
                    isDarkMode ? "border-gray-700" : "border-gray-300"
                  }`}
                >
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleBack}
                      className={`py-2 px-4 border rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
                        isDarkMode
                          ? "bg-gray-800 border-gray-600 text-gray-300 hover:bg-gray-700"
                          : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      Mulai War Room
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Delete Confirmation Popup */}
      {showDeleteConfirm && participantToDelete && (
        <ConfirmDeletePopup
          title="Hapus Partisipan"
          message={`Apakah Anda yakin ingin menghapus partisipan "${participantToDelete.name}" dari War Room ini?`}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
          isDarkMode={isDarkMode}
          loading={loading}
        />
      )}
    </div>
  );
}
