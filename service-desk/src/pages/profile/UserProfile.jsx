import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar.jsx";
import {
  DEFAULT_LAYOUT,
  getNavbarVariant,
} from "../../data/navbarVariants.jsx";
import { resolveLayoutFromRole } from "../../data/roleLayoutMap.js";
import { decodeJwt } from "../../utils/jwt.js";
import { useLogout } from "../../hooks/useLogout.js";

const FormInput = ({ label, id, isDarkMode = false, ...props }) => (
    <div>
      <label htmlFor={id} className={`block text-sm font-medium mb-1 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>{label}</label>
      <input id={id} className={`block w-full px-3 py-2 border border-indigo-500 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${isDarkMode ? "bg-gray-800 text-white placeholder-gray-500 disabled:bg-gray-700" : "bg-white placeholder-gray-400 disabled:bg-gray-100"}`} {...props} />
    </div>
);

const parseStoredProfile = () => {
  const raw = localStorage.getItem("user_profile");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error("Failed to parse stored profile:", error);
    localStorage.removeItem("user_profile");
    return null;
  }
};

const buildProfileFromToken = (decoded) => {
  if (!decoded) return null;
  return {
    user_id: decoded.sub,
    email: decoded.email,
    name: decoded.name,
    role: decoded.role,
    nip: decoded.nip,
    phone_number: decoded.phone_number,
    department: decoded.department || decoded.departemen,
    division: decoded.division,
    section: decoded.section,
    position: decoded.position,
    skills: decoded.skills || [],
  };
};

export default function UserProfile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [layoutKey, setLayoutKey] = useState(DEFAULT_LAYOUT);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState(null);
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
    const token = localStorage.getItem("jwt_token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }
    const storedProfile = parseStoredProfile();
    const decoded = decodeJwt(token);
    const resolvedProfile = storedProfile || buildProfileFromToken(decoded);
    setProfile(resolvedProfile);
    const storedRole = localStorage.getItem("user_role");
    setLayoutKey(resolveLayoutFromRole(storedRole));
    setLoading(false);
  }, [navigate]);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || "",
        nip: profile.nip || "",
        email: profile.email || "",
        phone_number: profile.phone_number || "",
        department: profile.department?.name || profile.department || "",
        division: profile.division?.name || profile.division || "",
        position: profile.position || "",
        skillsText: Array.isArray(profile.skills) ? profile.skills.join(", ") : "",
      });
    }
  }, [profile]);

  const { links, actions } = useMemo(
    () => getNavbarVariant(layoutKey, { 
      onLogout: handleLogout,
      toggleDarkMode,
      isDarkMode
    }),
    [layoutKey, handleLogout, toggleDarkMode, isDarkMode]
  );

  const avatarInitials = profile?.name
    ? profile.name
        .split(" ")
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join("")
        .toUpperCase()
    : "SD";

  if (loading || !formData) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? "bg-gray-950" : "bg-slate-50"}`}>
        <div className="text-center space-y-3">
          <div className={`mx-auto h-12 w-12 rounded-full border-4 border-t-indigo-500 animate-spin ${isDarkMode ? "border-indigo-900" : "border-indigo-200"}`}></div>
          <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-slate-500"}`}>Memuat data profil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative font-sans min-h-screen transition-colors duration-500 ${isDarkMode ? "bg-gray-950 text-gray-300" : "bg-gray-100 text-gray-900"}`}>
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
                    background: isDarkMode ? "linear-gradient(to top, rgba(30, 27, 75, 0.9), transparent)" : "linear-gradient(to top, rgba(79, 70, 229, 1), transparent)",
                }}
            ></div>
        </div>
        {isDarkMode && <div className="absolute inset-0 bg-black/40" />}
        <div className="relative z-10">
            <Navbar links={links} activeLink="/profil" actions={actions} isDarkMode={isDarkMode} />
            <main className="container mx-auto px-4 pt-6 pb-12">
                <div className="text-center mb-8">
                    <h1 className={`text-5xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>Profil Pengguna</h1>
                </div>

                <div className={`max-w-7xl mx-auto p-8 rounded-2xl shadow-lg border-2 border-indigo-500 ${isDarkMode ? "bg-gray-900/80 backdrop-blur-sm" : "bg-white/80 backdrop-blur-sm"}`}>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Left Column */}
                        <div className="md:col-span-1 space-y-8">
                            <section className="flex flex-col items-center gap-4 text-center">
                                <div className="relative">
                                    {profile?.photoUrl ? (
                                        <img src={profile.photoUrl} alt="Profile" className="h-32 w-32 rounded-full object-cover border-4 border-white shadow-lg" />
                                    ) : (
                                        <div className="h-32 w-32 rounded-full bg-indigo-500 flex items-center justify-center text-white text-4xl font-bold border-4 border-white shadow-lg">
                                            {avatarInitials}
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <h2 className={`text-2xl font-bold ${isDarkMode ? "text-white" : "text-gray-800"}`}>{profile.name}</h2>
                                    <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>{profile.role?.name || profile.role}</p>
                                </div>
                            </section>
                        </div>

                        {/* Right Column */}
                        <div className="md:col-span-2 space-y-8">
                            <section>
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className={`text-xl font-semibold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>Informasi Pribadi</h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormInput id="name" label="Nama Lengkap" isDarkMode={isDarkMode} value={formData.name} disabled />
                                    <FormInput id="nip" label="NIP" isDarkMode={isDarkMode} value={formData.nip} disabled />
                                    <FormInput id="email" label="Email" isDarkMode={isDarkMode} type="email" value={formData.email} disabled />
                                    <FormInput id="phone_number" label="No. HP" isDarkMode={isDarkMode} value={formData.phone_number} disabled />
                                </div>
                            </section>

                            <section className={`pt-8 border-t ${isDarkMode ? "border-gray-700" : "border-gray-300"}`}>
                                <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>Informasi Organisasi</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormInput id="department" label="Departemen" isDarkMode={isDarkMode} value={formData.department} disabled />
                                    <FormInput id="division" label="Divisi" isDarkMode={isDarkMode} value={formData.division} disabled />
                                    <FormInput id="position" label="Jabatan" isDarkMode={isDarkMode} value={formData.position} disabled />
                                </div>
                            </section>

                            <section className={`pt-8 border-t ${isDarkMode ? "border-gray-700" : "border-gray-300"}`}>
                                <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>Keahlian & Kompetensi</h2>
                                <div className="flex flex-wrap gap-2">
                                    {formData.skillsText.split(',').map((skill, index) => skill.trim() && (
                                        <span key={index} className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${isDarkMode ? "bg-indigo-900/30 text-indigo-300" : "bg-indigo-100 text-indigo-800"}`}>
                                            {skill.trim()}
                                        </span>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    </div>
  );
}