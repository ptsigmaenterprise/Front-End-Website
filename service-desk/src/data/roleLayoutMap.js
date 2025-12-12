import { DEFAULT_LAYOUT } from "./navbarVariants.jsx";

export const ROLE_LAYOUT_MAP = {
  admin_diskominfo: "admin-kota",
  admin_opd: "admin-opd",
  pegawai_opd: "opd",
  kasi: "seksi",
  kabid: "bidang",
  teknisi: "teknisi",
};

const normalizeRole = (role) => {
  if (!role) {
    return null;
  }

  if (typeof role === "string") {
    return role.toLowerCase();
  }

  if (typeof role === "object") {
    if (typeof role.role_name === "string") {
      return role.role_name.toLowerCase();
    }
    if (typeof role.name === "string") {
      return role.name.toLowerCase();
    }
  }

  return null;
};

export const resolveLayoutFromRole = (role) => {
  const normalizedRole = normalizeRole(role);
  if (!normalizedRole) {
    return DEFAULT_LAYOUT;
  }
  return ROLE_LAYOUT_MAP[normalizedRole] || DEFAULT_LAYOUT;
};
