import React from "react";
import { Settings, Calendar, Shield, Home, Moon, Sun } from "lucide-react";
import ProfileMenuButton from "../components/layout/ProfileMenuButton.jsx";
import NotificationButton from "../components/layout/NotificationButton.jsx";

const buildArtikelPath = (layout) => `/artikel?layout=${layout}`;
const buildKelolaArtikelPath = (layout) => `/kelola-artikel?layout=${layout}`;
const buildFaqPath = (layout) => `/faq?layout=${layout}`;

export const DEFAULT_LAYOUT = "masyarakat";

export const NAVBAR_VARIANTS = {
  masyarakat: {
    links: [
      { to: "/", text: "Beranda" },
      { to: "/cari-tiket", text: "Cari Tiket" },
      {
        text: "Knowledge Base",
        children: [
          { to: buildArtikelPath("masyarakat"), text: "Artikel" },
          { to: buildFaqPath("masyarakat"), text: "FAQ" },
        ],
      },
    ],
    renderActions: ({ toggleDarkMode, isDarkMode }) => (
      <div className="flex items-center space-x-4">
        <button
          type="button"
          data-type="theme"
          onClick={toggleDarkMode}
          aria-pressed={isDarkMode}
          aria-label={
            isDarkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"
          }
          className={`p-2 rounded-full border transition-colors duration-300 ${
            isDarkMode
              ? "border-gray-700 text-gray-100 hover:bg-gray-800"
              : "border-gray-200 text-gray-600 hover:bg-gray-100"
          }`}
        >
          {isDarkMode ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
        <a
          href="/login"
          data-type="login"
          className={`font-semibold border px-4 py-2 rounded-full transition-colors ${
            isDarkMode
              ? "border-indigo-400 text-indigo-400 hover:bg-indigo-500 hover:text-white hover:border-indigo-500"
              : "border-indigo-500 text-indigo-500 hover:bg-indigo-500 hover:text-white"
          }`}
        >
          Login
        </a>
      </div>
    ),
  },
  opd: {
    links: [
      { to: "/opd", text: "Beranda" },
      { to: "/opd/tiket-saya", text: "Tiket Saya" },
      {
        text: "Knowledge Base",
        children: [
          { to: buildArtikelPath("opd"), text: "Artikel" },
          { to: buildFaqPath("opd"), text: "FAQ" },
        ],
      },
    ],
    renderActions: ({ onLogout, toggleDarkMode, isDarkMode }) => {
      const variant = isDarkMode ? "dark" : "light";
      return (
        <div className="flex items-center space-x-4">
          <button
            type="button"
            data-type="theme"
            onClick={toggleDarkMode}
            aria-pressed={isDarkMode}
            aria-label={
              isDarkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"
            }
            className={`p-2 rounded-full border transition-colors duration-300 ${
              isDarkMode
                ? "border-gray-700 text-gray-100 hover:bg-gray-800"
                : "border-gray-200 text-gray-600 hover:bg-gray-100"
            }`}
          >
            {isDarkMode ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <NotificationButton variant={variant} data-type="notification" />
          <ProfileMenuButton onLogout={onLogout} variant={variant} data-type="profile" />
        </div>
      );
    },
  },
  "admin-opd": {
    links: [
      { to: "/admin-opd/home", text: "Home" },
      {
        text: "Dashboard",
        children: [
          { to: "/admin-opd", text: "Dashboard Utama" },
          { to: "/dashboard/sla", text: "Dashboard SLA" },
          { to: "/dashboard/approval-escalation", text: "Approval & Eskalasi" },
          { to: "/dashboard/kualitas-layanan", text: "Kualitas Layanan" },
        ],
      },
      {
        text: "Service Desk",
        children: [
          { to: "/admin-opd/tiket", text: "List Ticket" },
          { to: "/admin-opd/tiket-saya", text: "Tiket Saya" },
          { to: "/war-room", text: "War Room" },
          { to: "/problem-management", text: "Problem Management" },
        ],
      },
      {
        text: "Knowledge Base",
        children: [
          { to: buildArtikelPath("admin-opd"), text: "Artikel" },
          { to: buildFaqPath("admin-opd"), text: "FAQ" },
        ],
      },
    ],
    renderActions: ({ onLogout, toggleDarkMode, isDarkMode }) => {
      const variant = isDarkMode ? "dark" : "light";
      return (
        <div className="flex items-center space-x-4">
          <button
            type="button"
            data-type="theme"
            onClick={toggleDarkMode}
            aria-pressed={isDarkMode}
            aria-label={
              isDarkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"
            }
            className={`p-2 rounded-full border transition-colors duration-300 ${
              isDarkMode
                ? "border-gray-700 text-gray-100 hover:bg-gray-800"
                : "border-gray-200 text-gray-600 hover:bg-gray-100"
            }`}
          >
            {isDarkMode ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <a href="/kalender" data-type="calendar" className={`${isDarkMode ? "text-gray-400 hover:text-indigo-400" : "text-gray-600 hover:text-indigo-500"}`}>
            <Calendar className="h-6 w-6" />
          </a>
          <NotificationButton variant={variant} data-type="notification" />
          <ProfileMenuButton
            onLogout={onLogout}
            variant={variant}
            data-type="profile"
            extraMenuItems={[
              {
                label: "Role Management",
                href: "/role-management",
                icon: Shield,
              },
            ]}
          />
        </div>
      );
    },
  },
  "admin-opd-service": {
    links: [
      { to: "/admin-opd", text: "Beranda" },
      { to: "/admin-opd/tiket", text: "Tiket" },
      { to: "/admin-opd/tiket-saya", text: "Tiket Saya" },
      { to: buildArtikelPath("admin-opd-service"), text: "Knowledge Base" },
    ],
    renderActions: ({ onLogout }) => (
      <div className="flex items-center space-x-4">
        <NotificationButton variant="light" data-type="notification" />
        <ProfileMenuButton
          onLogout={onLogout}
          data-type="profile"
          extraMenuItems={[
            {
              label: "Role Management",
              href: "/role-management",
              icon: Shield,
            },
          ]}
        />
      </div>
    ),
  },
  "admin-kota": {
    links: [
      { to: "/admin-kota/home", text: "Home" },
      {
        text: "Dashboard",
        children: [
          { to: "/admin-kota", text: "Dashboard Admin KOTA" },
        ],
      },
      {
        text: "Service Desk",
        children: [
          { to: "/admin-kota/service-desk", text: "List Ticket" },
          { to: "/admin-kota/tiket-saya", text: "Tiket Saya" },
          { to: "/war-room", text: "War Room" },
          { to: "/problem-management", text: "Problem Management" },
        ],
      },
          {
            text: "Knowledge Base",
            children: [
              { to: buildArtikelPath("admin-kota"), text: "Artikel" },
              { to: buildFaqPath("admin-kota"), text: "FAQ" },
            ],
          },
    ],
    renderActions: ({ onLogout, toggleDarkMode, isDarkMode }) => {
      const variant = isDarkMode ? "dark" : "light";
      const iconButtonClass = isDarkMode
        ? "text-gray-200 hover:text-indigo-300"
        : "text-gray-600 hover:text-indigo-500";

      return (
        <div className="flex items-center space-x-4">
          <button
            type="button"
            data-type="theme"
            onClick={toggleDarkMode}
            aria-pressed={isDarkMode}
            aria-label={
              isDarkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"
            }
            className={`p-2 rounded-full border transition-colors duration-300 ${
              isDarkMode
                ? "border-gray-700 text-gray-100 hover:bg-gray-800"
                : "border-gray-200 text-gray-600 hover:bg-gray-100"
            }`}
          >
            {isDarkMode ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <a href="/kalender" data-type="calendar" className={iconButtonClass}>
            <Calendar className="h-6 w-6" />
          </a>
          <NotificationButton variant={variant} data-type="notification" />
          <ProfileMenuButton
            onLogout={onLogout}
            variant={variant}
            data-type="profile"
            extraMenuItems={[
              {
                label: "Role Management",
                href: "/role-management",
                icon: Shield,
              },
            ]}
          />
        </div>
      );
    },
  },
  seksi: {
    links: [
      { to: "/seksi/home", text: "Home" },
      { to: "/seksi", text: "Dashboard" },
      {
        text: "Service Desk",
        children: [
          {
            to: "/seksi/tiket",
            text: "List Ticket",
          },
          { to: "/seksi/tiket-saya", text: "Tiket Saya" },
          { to: "/war-room", text: "War Room" },
          { to: "/problem-management", text: "Problem Management" },
        ],
      },
      {
        text: "Knowledge Base",
        children: [
          { to: buildArtikelPath("seksi"), text: "Artikel" },
          { to: buildKelolaArtikelPath("seksi"), text: "Kelola Artikel" },
          { to: buildFaqPath("seksi"), text: "FAQ" },
        ],
      },
    ],
    renderActions: ({ onLogout, toggleDarkMode, isDarkMode }) => {
      const variant = isDarkMode ? "dark" : "light";
      const iconButtonClass = isDarkMode
        ? "text-gray-200 hover:text-indigo-300"
        : "text-gray-600 hover:text-indigo-500";

      return (
        <div className="flex items-center space-x-4">
          <button
            type="button"
            data-type="theme"
            onClick={toggleDarkMode}
            aria-pressed={isDarkMode}
            aria-label={
              isDarkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"
            }
            className={`p-2 rounded-full border transition-colors duration-300 ${
              isDarkMode
                ? "border-gray-700 text-gray-100 hover:bg-gray-800"
                : "border-gray-200 text-gray-600 hover:bg-gray-100"
            }`}
          >
            {isDarkMode ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <a href="/kalender" data-type="calendar" className={iconButtonClass}>
            <Calendar className="h-6 w-6" />
          </a>
          <NotificationButton variant={variant} data-type="notification" />
          <ProfileMenuButton onLogout={onLogout} variant={variant} data-type="profile" />
        </div>
      );
    },
  },
  teknisi: {
    links: [
      { to: "/teknisi/home", text: "Home" },
      { to: "/teknisi", text: "Dashboard" },
      {
        text: "Service Desk",
        children: [
          { to: "/teknisi/tiket", text: "List Ticket" },
          { to: "/teknisi/tiket-saya", text: "Tiket Saya" },
          { to: "/war-room", text: "War Room" },
          { to: "/problem-management", text: "Problem Management" },
        ],
      },
      { to: "/gamifikasi", text: "Gamifikasi" },
      {
        text: "Knowledge Base",
        children: [
          { to: buildArtikelPath("teknisi"), text: "Artikel" },
          { to: buildFaqPath("teknisi"), text: "FAQ" },
        ],
      },
    ],
    renderActions: ({ onLogout, toggleDarkMode, isDarkMode }) => {
      const variant = isDarkMode ? "dark" : "light";
      return (
        <div className="flex items-center space-x-4">
          <button
            type="button"
            data-type="theme"
            onClick={toggleDarkMode}
            aria-pressed={isDarkMode}
            aria-label={
              isDarkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"
            }
            className={`p-2 rounded-full border transition-colors duration-300 ${
              isDarkMode
                ? "border-gray-700 text-gray-100 hover:bg-gray-800"
                : "border-gray-200 text-gray-600 hover:bg-gray-100"
            }`}
          >
            {isDarkMode ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <a href="/kalender" data-type="calendar" className={`${isDarkMode ? "text-gray-400 hover:text-indigo-400" : "text-gray-600 hover:text-indigo-500"}`}>
            <Calendar className="h-6 w-6" />
          </a>
          <NotificationButton variant={variant} data-type="notification" />
          <ProfileMenuButton onLogout={onLogout} variant={variant} data-type="profile" />
        </div>
      );
    },
  },
  "teknisi-service": {
    links: [
      { to: "/teknisi/home", text: "Home" },
      { to: "/teknisi", text: "Dashboard" },
      {
        text: "Service Desk",
        children: [
          { to: "/teknisi/tiket", text: "List Ticket" },
          { to: "/teknisi/tiket-saya", text: "Tiket Saya" },
          { to: "/war-room", text: "War Room" },
          { to: "/problem-management", text: "Problem Management" },
        ],
      },
      { to: "/gamifikasi", text: "Gamifikasi" },
      {
        text: "Knowledge Base",
        children: [
          { to: buildArtikelPath("teknisi-service"), text: "Artikel" },
          { to: buildFaqPath("teknisi-service"), text: "FAQ" },
        ],
      },
    ],
    renderActions: ({ onLogout, toggleDarkMode, isDarkMode }) => {
      const variant = isDarkMode ? "dark" : "light";
      return (
        <div className="flex items-center space-x-4">
          <button
            type="button"
            data-type="theme"
            onClick={toggleDarkMode}
            aria-pressed={isDarkMode}
            aria-label={
              isDarkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"
            }
            className={`p-2 rounded-full border transition-colors duration-300 ${
              isDarkMode
                ? "border-gray-700 text-gray-100 hover:bg-gray-800"
                : "border-gray-200 text-gray-600 hover:bg-gray-100"
            }`}
          >
            {isDarkMode ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <a href="/kalender" data-type="calendar" className={`${isDarkMode ? "text-gray-400 hover:text-indigo-400" : "text-gray-600 hover:text-indigo-500"}`}>
            <Calendar className="h-6 w-6" />
          </a>
          <NotificationButton variant={variant} data-type="notification" />
          <ProfileMenuButton onLogout={onLogout} variant={variant} data-type="profile" />
        </div>
      );
    },
  },
  bidang: {
    links: [
      { to: "/bidang/home", text: "Home" },
      { to: "/bidang", text: "Dashboard" },
      {
        text: "Service Desk",
        children: [
          { to: "/bidang/service-desk", text: "List Ticket" },
          { to: "/bidang/tiket-saya", text: "Tiket Saya" },
        ],
      },
      {
        text: "Knowledge Base",
        children: [
          { to: buildArtikelPath("bidang"), text: "Artikel" },
          { to: buildKelolaArtikelPath("bidang"), text: "Kelola Artikel" },
          { to: buildFaqPath("bidang"), text: "FAQ" },
        ],
      },
    ],
    renderActions: ({ onLogout, toggleDarkMode, isDarkMode }) => {
      const variant = isDarkMode ? "dark" : "light";
      const iconButtonClass = isDarkMode
        ? "text-gray-200 hover:text-indigo-300"
        : "text-gray-600 hover:text-indigo-500";

      return (
        <div className="flex items-center space-x-4">
          <button
            type="button"
            data-type="theme"
            onClick={toggleDarkMode}
            aria-pressed={isDarkMode}
            aria-label={
              isDarkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"
            }
            className={`p-2 rounded-full border transition-colors duration-300 ${
              isDarkMode
                ? "border-gray-700 text-gray-100 hover:bg-gray-800"
                : "border-gray-200 text-gray-600 hover:bg-gray-100"
            }`}
          >
            {isDarkMode ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <a href="/kalender" data-type="calendar" className={iconButtonClass}>
            <Calendar className="h-6 w-6" />
          </a>
          <NotificationButton variant={variant} data-type="notification" />
          <ProfileMenuButton onLogout={onLogout} variant={variant} data-type="profile" />
        </div>
      );
    },
  },
};

export const getNavbarVariant = (layout, options = {}) => {
  const normalized = NAVBAR_VARIANTS[layout] ? layout : DEFAULT_LAYOUT;
  const variant = NAVBAR_VARIANTS[normalized];
  const actions = variant.renderActions
    ? variant.renderActions(options)
    : variant.actions;

  return {
    key: normalized,
    links: variant.links,
    actions,
  };
};
