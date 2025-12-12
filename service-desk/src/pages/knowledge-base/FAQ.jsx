import React from "react";
import { Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../../components/layout/Navbar.jsx";
import { dummyFaqs } from "../../data/dummyFaqs.js";
import FaqItem from "./FaqItem.jsx";
import {
  DEFAULT_LAYOUT,
  getNavbarVariant,
} from "../../data/navbarVariants.jsx";
import { useLogout } from "../../hooks/useLogout.js";

export default function FAQ() {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [searchParams] = useSearchParams();
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const handleLogout = useLogout();

  React.useEffect(() => {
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

  const requestedLayout = searchParams.get("layout") || DEFAULT_LAYOUT;

  const { key: layoutKey, links, actions } = React.useMemo(
    () =>
      getNavbarVariant(requestedLayout, {
        onLogout: handleLogout,
        toggleDarkMode,
        isDarkMode,
      }),
    [requestedLayout, handleLogout, toggleDarkMode, isDarkMode]
  );

  const faqPath = React.useMemo(
    () => `/faq?layout=${layoutKey}`,
    [layoutKey]
  );

  const filteredFaqs = React.useMemo(() => {
    if (!searchTerm) {
      return dummyFaqs;
    }
    return dummyFaqs.filter((faq) =>
      faq.question.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  const renderContent = () => {
    if (filteredFaqs.length === 0) {
      return (
        <p className={`text-center ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
          Tidak ada FAQ yang sesuai dengan pencarian Anda.
        </p>
      );
    }

    return filteredFaqs.map((faq) => <FaqItem key={faq.id} faq={faq} isDarkMode={isDarkMode} />);
  };

  return (
    <div className={`relative font-sans min-h-screen transition-colors duration-500 ${isDarkMode ? "bg-gray-950 text-gray-300" : "bg-white text-gray-900"}`}>
      {/* Background Layer */}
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
            background: "linear-gradient(to top, rgba(79, 70, 229, 1), transparent)",
          }}
        ></div>
        {isDarkMode && <div className="absolute inset-0 bg-black/40" />}
      </div>

      {/* Content Layer */}
      <div className="relative z-10">
        <Navbar links={links} activeLink={faqPath} actions={actions} isDarkMode={isDarkMode} />

        <main className="container mx-auto px-4 pt-6 pb-12">
          <div className="text-center mb-8">
            <h1 className={`text-4xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
              Pusat Bantuan - FAQ (Frequently Asked Question)
            </h1>
            <p className={`text-lg mt-2 ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
              Temukan jawaban cepat untuk pertanyaan yang sering diajukan
            </p>
          </div>
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4">
                <Search className={`h-5 w-5 ${isDarkMode ? "text-indigo-300" : "text-gray-400"}`} />
              </span>
              <input
                type="text"
                placeholder="Cari pertanyaan..."
                className={`w-full pl-12 pr-4 py-3 border rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  isDarkMode
                    ? "bg-gray-900 text-white placeholder-gray-400 border-indigo-500"
                    : "bg-white text-gray-700 placeholder-gray-500 border-indigo-500"
                }`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </main>

        <div className="container mx-auto px-4 pb-8 pt-6">
          <div className={`max-w-3xl mx-auto p-8 rounded-lg shadow-lg border-2 border-indigo-500 ${isDarkMode ? "bg-gray-900" : "bg-white"}`}>
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}
