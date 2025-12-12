import React from "react";
import { useNavigate } from "react-router-dom";
import { Moon, Sun, FileText, Search, RefreshCw, MessageSquare, CheckCircle } from "lucide-react";
import Footer from "../../components/layout/Footer";
import OPDReportForm from "../../components/forms/OPDReportForm";
import Navbar from "../../components/layout/Navbar";
import HeroSection from "../../components/sections/HeroSection";
import StepsSection from "../../components/sections/StepsSection";
import ReportCounterSection from "../../components/sections/ReportCounterSection";
import ConnectedInstancesSection from "../../components/sections/ConnectedInstancesSection";
import ProfileMenuButton from "../../components/layout/ProfileMenuButton.jsx";
import NotificationButton from "../../components/layout/NotificationButton.jsx";
import { useLogout } from "../../hooks/useLogout.js";
import { getNavbarVariant } from "../../data/navbarVariants.jsx";

const baseHeroBackgroundStyle = {
  backgroundImage: "url('/images/backgrounds/hero-bg.png')",
  backgroundPosition: "center-left",
  backgroundRepeat: "no-repeat",
  WebkitMaskImage: "linear-gradient(to bottom, black 80%, transparent 100%)",
  maskImage: "linear-gradient(to bottom, black 80%, transparent 100%)",
};

const heroTitle = "Layanan Aspirasi dan\nPengaduan Online Rakyat";
const heroSubtitle =
  "Sampaikan laporan Anda langsung\nkepada instansi pemerintah berwenang";

const stepsItems = [
  {
    title: "Tulis Laporan",
    description: "Laporkan keluhan atau aspirasi anda dengan jelas dan lengkap.",
    icon: FileText,
  },
  {
    title: "Proses Verifikasi",
    description: "Laporan anda akan diverifikasi dan diteruskan kepada instansi berwenang.",
    icon: Search,
  },
  {
    title: "Tindak Lanjut",
    description: "Instansi akan menindaklanjuti dan menyelesaikan laporan anda.",
    icon: RefreshCw,
  },
  {
    title: "Beri Tanggapan",
    description: "Anda dapat menanggapi balasan yang diberikan oleh instansi.",
    icon: MessageSquare,
  },
  {
    title: "Selesai",
    description: "Laporan dianggap selesai apabila sudah ditangani dengan baik.",
    icon: CheckCircle,
  },
];

const connectedInstancesItems = [
  { value: "55", description: "Organisasi Perangkat Daerah" },
  { value: "123", description: "Unit Pelaksana Teknis" },
  { value: "375", description: "Desa dan Kelurahan" },
  { value: "81", description: "Satuan Pendidikan" },
  { value: "34", description: "Fasilitas Kesehatan" },
];

const AnimatedSection = ({ children, className = "", delay = 0 }) => {
  const ref = React.useRef(null);
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === element && entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(element);
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${className} transform transition duration-700 ease-out ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

export default function OPD() {
  const navigate = useNavigate();
  const handleLogout = useLogout();

  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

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

  const { links, actions } = React.useMemo(
    () =>
      getNavbarVariant("opd", {
        onLogout: handleLogout,
        toggleDarkMode,
        isDarkMode,
      }),
    [handleLogout, toggleDarkMode, isDarkMode]
  );

  const handleTicketSearch = React.useCallback((ticketId) => {
    if (ticketId && ticketId.trim()) {
      navigate(`/opd/tiket-saya?ticket=${encodeURIComponent(ticketId.trim())}`);
    }
  }, [navigate]);

  const heroBackgroundStyle = React.useMemo(() => {
    if (!isDarkMode) {
      return baseHeroBackgroundStyle;
    }
    return {
      ...baseHeroBackgroundStyle,
      filter: "brightness(0.85)",
    };
  }, [isDarkMode]);

  return (
    <div
      className={`font-sans transition-colors duration-500 ${
        isDarkMode ? "bg-gray-950 text-gray-100" : "bg-gray-100 text-gray-900"
      }`}
    >
      <Navbar
        links={links}
        activeLink="/opd"
        actions={actions}
        isDarkMode={isDarkMode}
        useFixed
      />
      <div>
        <div
          className="min-h-screen bg-cover md:bg-[length:60%]"
          style={heroBackgroundStyle}
        >
          <div className="pt-36 md:pt-48 min-h-screen">
            <AnimatedSection delay={100}>
              <HeroSection
                title={heroTitle}
                subtitle={heroSubtitle}
                searchPlaceholder="Masukkan ID Tiket Anda..."
                searchButtonLabel="Cari"
                onSearch={handleTicketSearch}
                isDarkMode={isDarkMode}
              />
            </AnimatedSection>
          </div>
        </div>

        <AnimatedSection delay={150}>
          <OPDReportForm isDarkMode={isDarkMode} />
        </AnimatedSection>

        <AnimatedSection delay={200}>
          <StepsSection
            items={stepsItems}
            backgroundClassName={isDarkMode ? "bg-indigo-900" : "bg-indigo-500"}
            isDarkMode={isDarkMode}
          />
        </AnimatedSection>

        <AnimatedSection delay={250}>
          <ReportCounterSection
            title="JUMLAH LAPORAN SEKARANG"
            isDarkMode={isDarkMode}
          />
        </AnimatedSection>

        <AnimatedSection delay={300}>
          <ConnectedInstancesSection
            title="INSTANSI TERHUBUNG"
            items={connectedInstancesItems}
            isDarkMode={isDarkMode}
          />
        </AnimatedSection>

        <AnimatedSection delay={350}>
          <Footer isDarkMode={isDarkMode} layout="opd" />
        </AnimatedSection>
      </div>
    </div>
  );
}
