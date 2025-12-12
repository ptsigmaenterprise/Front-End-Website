import React from "react";
import { Wrench, Clock, Mail } from "lucide-react";

export default function Maintenance() {
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  React.useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  return (
    <div
      className={`min-h-screen flex items-center justify-center px-4 transition-colors duration-500 ${
        isDarkMode ? "bg-gray-950" : "bg-gray-100"
      }`}
    >
      <div className="max-w-2xl w-full text-center">
        <div
          className={`p-8 rounded-2xl shadow-xl ${
            isDarkMode ? "bg-gray-900" : "bg-white"
          }`}
        >
          <div className="flex justify-center mb-6">
            <div
              className={`p-4 rounded-full ${
                isDarkMode ? "bg-indigo-900/50" : "bg-indigo-100"
              }`}
            >
              <Wrench
                className={`h-16 w-16 ${
                  isDarkMode ? "text-indigo-400" : "text-indigo-500"
                }`}
              />
            </div>
          </div>

          <h1
            className={`text-3xl md:text-4xl font-bold mb-4 ${
              isDarkMode ? "text-gray-100" : "text-gray-800"
            }`}
          >
            Sedang Dalam Pemeliharaan
          </h1>

          <p
            className={`text-lg mb-8 ${
              isDarkMode ? "text-gray-400" : "text-gray-600"
            }`}
          >
            Kami sedang melakukan pemeliharaan sistem untuk meningkatkan layanan kami.
            Mohon maaf atas ketidaknyamanan ini.
          </p>

          <div
            className={`flex flex-col md:flex-row items-center justify-center gap-6 mb-8 p-6 rounded-xl ${
              isDarkMode ? "bg-gray-800" : "bg-gray-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <Clock
                className={`h-6 w-6 ${
                  isDarkMode ? "text-indigo-400" : "text-indigo-500"
                }`}
              />
              <div className="text-left">
                <p
                  className={`text-sm ${
                    isDarkMode ? "text-gray-500" : "text-gray-500"
                  }`}
                >
                  Estimasi Selesai
                </p>
                <p
                  className={`font-semibold ${
                    isDarkMode ? "text-gray-200" : "text-gray-700"
                  }`}
                >
                  Segera
                </p>
              </div>
            </div>

            <div
              className={`hidden md:block w-px h-12 ${
                isDarkMode ? "bg-gray-700" : "bg-gray-300"
              }`}
            />

            <div className="flex items-center gap-3">
              <Mail
                className={`h-6 w-6 ${
                  isDarkMode ? "text-indigo-400" : "text-indigo-500"
                }`}
              />
              <div className="text-left">
                <p
                  className={`text-sm ${
                    isDarkMode ? "text-gray-500" : "text-gray-500"
                  }`}
                >
                  Hubungi Kami
                </p>
                <p
                  className={`font-semibold ${
                    isDarkMode ? "text-gray-200" : "text-gray-700"
                  }`}
                >
                  support@servicedesk.id
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-2">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`w-3 h-3 rounded-full animate-bounce ${
                  isDarkMode ? "bg-indigo-400" : "bg-indigo-500"
                }`}
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>

        <p
          className={`mt-6 text-sm ${
            isDarkMode ? "text-gray-600" : "text-gray-500"
          }`}
        >
          &copy; {new Date().getFullYear()} Service Desk. All rights reserved.
        </p>
      </div>
    </div>
  );
}
