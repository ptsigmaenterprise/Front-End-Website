import React from "react";
import { X, Mail, Building2, FileText, Badge, Briefcase } from "lucide-react";
import { useHideFooter } from "../../hooks/useHideFooter.js";

const ROLE_DISPLAY_NAMES = {
  pegawai_opd: "Pegawai OPD",
  kasi: "KASI",
  kabid: "KABID",
  teknisi: "Teknisi",
  masyarakat: "Masyarakat",
  admin_opd: "Admin OPD",
  admin_kota: "Admin Kota",
};

export default function EmployeeDetailModal({
  open,
  employee,
  onClose,
  isDarkMode = false,
  isLoading = false,
}) {
  useHideFooter(open);

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        } ${isDarkMode ? "bg-black/50" : "bg-black/30"}`}
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className={`rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden transition-all duration-300 border ${
            isDarkMode
              ? "border-gray-700"
              : "border-gray-200"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div
            className={`sticky top-0 flex items-center justify-between p-6 ${
              isDarkMode
                ? "bg-indigo-600"
                : "bg-indigo-500"
            }`}
          >
            <h2
              className="text-2xl font-bold text-white"
            >
              Detail Pegawai
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg transition-colors hover:bg-indigo-600 text-white hover:text-gray-100"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Modal Content */}
          <div className={`p-6 space-y-6 ${isDarkMode ? "bg-gray-900" : "bg-white"}`}>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <div
                  className={`h-8 w-8 animate-spin rounded-full border-4 ${
                    isDarkMode
                      ? "border-indigo-900 border-t-indigo-400"
                      : "border-indigo-200 border-t-indigo-500"
                  }`}
                ></div>
              </div>
            ) : employee ? (
              <>
                {/* Name Section */}
                <div className="space-y-2">
                  <h3
                    className={`text-3xl font-bold ${
                      isDarkMode ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {employee.name}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        isDarkMode
                          ? "bg-indigo-900/30 text-indigo-300"
                          : "bg-indigo-100 text-indigo-700"
                      }`}
                    >
                      {ROLE_DISPLAY_NAMES[employee.role] || employee.role}
                    </span>
                  </div>
                </div>

                {/* Divider */}
                <div
                  className={`h-px ${
                    isDarkMode ? "bg-gray-700" : "bg-gray-200"
                  }`}
                ></div>

                {/* Information Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Email */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Mail
                        className={`h-5 w-5 ${
                          isDarkMode ? "text-indigo-400" : "text-indigo-600"
                        }`}
                      />
                      <label
                        className={`font-semibold ${
                          isDarkMode ? "text-gray-300" : "text-gray-700"
                        }`}
                      >
                        Email
                      </label>
                    </div>
                    <p
                      className={`text-sm ml-7 ${
                        isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}
                    >
                      {employee.email}
                    </p>
                  </div>

                  {/* NIP */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <FileText
                        className={`h-5 w-5 ${
                          isDarkMode ? "text-indigo-400" : "text-indigo-600"
                        }`}
                      />
                      <label
                        className={`font-semibold ${
                          isDarkMode ? "text-gray-300" : "text-gray-700"
                        }`}
                      >
                        NIP
                      </label>
                    </div>
                    <p
                      className={`text-sm ml-7 ${
                        isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}
                    >
                      {employee.nip}
                    </p>
                  </div>

                  {/* Department */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Building2
                        className={`h-5 w-5 ${
                          isDarkMode ? "text-indigo-400" : "text-indigo-600"
                        }`}
                      />
                      <label
                        className={`font-semibold ${
                          isDarkMode ? "text-gray-300" : "text-gray-700"
                        }`}
                      >
                        Departemen
                      </label>
                    </div>
                    <p
                      className={`text-sm ml-7 ${
                        isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}
                    >
                      {employee.department}
                    </p>
                  </div>

                  {/* Division */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Briefcase
                        className={`h-5 w-5 ${
                          isDarkMode ? "text-indigo-400" : "text-indigo-600"
                        }`}
                      />
                      <label
                        className={`font-semibold ${
                          isDarkMode ? "text-gray-300" : "text-gray-700"
                        }`}
                      >
                        Bidang/Divisi
                      </label>
                    </div>
                    <p
                      className={`text-sm ml-7 ${
                        isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}
                    >
                      {employee.division || "-"}
                    </p>
                  </div>

                  {/* Section */}
                  {employee.section && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge
                          className={`h-5 w-5 ${
                            isDarkMode
                              ? "text-indigo-400"
                              : "text-indigo-600"
                          }`}
                        />
                        <label
                          className={`font-semibold ${
                            isDarkMode ? "text-gray-300" : "text-gray-700"
                          }`}
                        >
                          Seksi
                        </label>
                      </div>
                      <p
                        className={`text-sm ml-7 ${
                          isDarkMode ? "text-gray-400" : "text-gray-600"
                        }`}
                      >
                        {employee.section}
                      </p>
                    </div>
                  )}

                  {/* Role */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge
                        className={`h-5 w-5 ${
                          isDarkMode ? "text-indigo-400" : "text-indigo-600"
                        }`}
                      />
                      <label
                        className={`font-semibold ${
                          isDarkMode ? "text-gray-300" : "text-gray-700"
                        }`}
                      >
                        Role Sistem
                      </label>
                    </div>
                    <p
                      className={`text-sm ml-7 ${
                        isDarkMode ? "text-gray-400" : "text-gray-600"
                      }`}
                    >
                      {ROLE_DISPLAY_NAMES[employee.role] || employee.role}
                    </p>
                  </div>
                </div>

                {/* Skills Section */}
                {employee.skills && employee.skills.length > 0 && (
                  <>
                    <div
                      className={`h-px ${
                        isDarkMode ? "bg-gray-700" : "bg-gray-200"
                      }`}
                    ></div>
                    <div className="space-y-3">
                      <h4
                        className={`font-semibold ${
                          isDarkMode ? "text-gray-300" : "text-gray-700"
                        }`}
                      >
                        Keahlian
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {employee.skills.map((skill, index) => (
                          <span
                            key={index}
                            className={`px-3 py-1 rounded-full text-sm ${
                              isDarkMode
                                ? "bg-gray-800 text-gray-300"
                                : "bg-gray-200 text-gray-700"
                            }`}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </>
            ) : (
              <p
                className={`text-center ${
                  isDarkMode ? "text-gray-400" : "text-gray-500"
                }`}
              >
                Tidak ada data pegawai
              </p>
            )}
          </div>

          {/* Modal Footer */}
          <div
            className={`sticky bottom-0 flex justify-end gap-3 p-6 ${
              isDarkMode
                ? "bg-gray-900"
                : "bg-white"
            }`}
          >
            <button
              onClick={onClose}
              className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                isDarkMode
                  ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                  : "bg-indigo-500 hover:bg-indigo-600 text-white"
              }`}
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
