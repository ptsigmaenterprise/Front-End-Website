import React from "react";
import { useSearchParams } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useLogout } from "../hooks/useLogout";
import { getNavbarVariant, DEFAULT_LAYOUT } from "../data/navbarVariants";
import { getSessionValue } from "../utils/session";

export default function ProfilPerusahaan() {
  // --- Dark Mode Logic (Consistent with Masyarakat.jsx) ---
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  });

  React.useEffect(() => {
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  // --- Dynamic Navbar Logic ---
  const [searchParams] = useSearchParams();
  const userRole = getSessionValue("user_role");
  const logout = useLogout();
  
  // Priority: 1. Query Param (?layout=...), 2. Session Role, 3. Default
  const requestedLayout = searchParams.get("layout");
  const roleLayout = userRole ? userRole.replace(/_/g, "-") : null;
  const layoutKey = requestedLayout || roleLayout || DEFAULT_LAYOUT;
  
  const { links: navLinks, actions: navActions } = getNavbarVariant(layoutKey, {
    onLogout: logout,
    toggleDarkMode,
    isDarkMode,
  });

  // --- Colors & Styles ---
  const textColor = isDarkMode ? "text-gray-200" : "text-indigo-500";
  const bodyTextColor = isDarkMode ? "text-gray-300" : "text-indigo-500"; // Updated to text-indigo-500 for consistency
  const headingGradient = "bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent"; 

  return (
    <div className="min-h-screen font-sans relative overflow-x-hidden">
      {/* 1. Solid Background Layer */}
      <div className={`absolute inset-0 -z-30 transition-colors duration-500 ${isDarkMode ? "bg-gray-950" : "bg-white"}`}></div>

      {/* 2. Image Background Layer */}
      <div className="absolute inset-0 -z-20 overflow-hidden pointer-events-none h-[600px] md:h-[900px]">
          {/* Left BG */}
          <div 
            className="absolute top-0 left-0 w-1/2 h-full bg-no-repeat"
            style={{ 
              backgroundImage: "url('/images/backgrounds/hero-bg.png')",
              backgroundPosition: "left bottom",
              backgroundSize: "85%",
              transform: "scaleY(-1)",
            }}
          ></div>
          {/* Right BG (Mirrored) */}
          <div 
            className="absolute top-0 right-0 w-1/2 h-full bg-no-repeat"
            style={{ 
              backgroundImage: "url('/images/backgrounds/hero-bg.png')",
              backgroundPosition: "left bottom", // Use left bottom because it's flipped, so 'left' becomes 'right' visually and 'bottom' becomes 'top'
              backgroundSize: "85%",
              transform: "scaleX(-1) scaleY(-1)",
            }}
          ></div>
           {/* Gradient Overlay for smooth transition */}
           <div className={`absolute inset-0 bg-gradient-to-b ${isDarkMode ? "from-transparent via-gray-950/10 to-gray-950" : "from-transparent via-white/10 to-white"}`}></div>
      </div>

      <Navbar
        links={navLinks}
        activeLink="/profil-perusahaan"
        actions={navActions}
        isDarkMode={isDarkMode}
        useFixed
      />

      <main className="relative z-10 container mx-auto px-4 pt-32 pb-20 text-center">
          
          {/* Section 1: Profil Perusahaan */}
          <div className="mb-20">
            <h1 className={`text-4xl md:text-5xl font-bold mb-8 ${headingGradient} pb-2`}>
              Profil<br />Perusahaan
            </h1>
            
            <div className="flex justify-center mb-8">
               <img src="/SIGMA logo.png" alt="SiGMA Logo" className="h-16 md:h-20 object-contain" />
            </div>

            <div className={`max-w-4xl mx-auto text-lg md:text-xl leading-relaxed space-y-4 ${bodyTextColor}`}>
              <p className="font-semibold">
                PT SIGMA (System Integration For Global Management Applications)
              </p>
              <p>
                Perusahaan kreatif PT. SIGMA didedikasikan untuk mengembangkan situs web dan aplikasi mobile,
                untuk mendukung bisnis, startup, dan lembaga-lembaga dalam menghadirkan solusi digital inovatif yang skalabel dan berdampak nyata. Mulai dari ide, desain, pengembangan, hingga peluncuran dan peningkatan berkelanjutan.
              </p>
              <p>
                PT SIGMA meyakini bahwa teknologi bukan hanya alat, melainkan jembatan yang menyatukan sistem, menyederhanakan kompleksitas, dan menghubungkan dunia.
              </p>
            </div>
          </div>

          {/* Section 2: Logo Perusahaan */}
          <div className={`w-screen relative left-1/2 -translate-x-1/2 py-20 mb-20 ${
            isDarkMode 
              ? "bg-gradient-to-b from-gray-950 via-indigo-900 to-gray-950" 
              : "bg-gradient-to-b from-white via-indigo-500 to-white"
          }`}>
            <div className="container mx-auto px-4">
              <h2 className={`text-3xl md:text-4xl font-bold mb-12 ${isDarkMode ? "text-white" : "text-indigo-500"} pb-2`}>
                Logo<br />Perusahaan
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto items-start">
                {/* Left: G Shape */}
                <div className="flex flex-col items-center">
                  <div className="mb-6 p-4">
                    <img src="/LOGO G.png" alt="G Logo" className="w-32 h-32 object-contain" />
                  </div>
                  <p className="text-lg md:text-xl text-center text-white font-medium">
                    Logo berbentuk huruf G<br />
                    merepresentasikan kata<br />
                    Grow - tumbuh dan<br />
                    berkembang.
                  </p>
                </div>

                {/* Right: Arrow Shape */}
                <div className="flex flex-col items-center">
                  <div className="mb-6 p-4">
                      {/* Using the same logo as requested. */}
                    <img src="/LOGO G.png" alt="Arrow Logo" className="w-32 h-32 object-contain" />
                  </div>
                  <p className="text-lg md:text-xl text-center text-white font-medium">
                    Panah yang mengarah ke<br />
                    atas melambangkan<br />
                    semangat progresif,<br />
                    inovasi, dan pencarian<br />
                    solusi terbaik.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Visi & Misi */}
          <div className="mb-12">
            <h2 className={`text-3xl md:text-4xl font-bold mb-12 ${headingGradient} pb-2`}>
              Visi & Misi<br />Perusahaan
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto">
              {/* Visi */}
              <div className="flex flex-col items-center">
                <h3 className={`text-3xl font-bold mb-6 ${textColor}`}>Visi</h3>
                <p className={`text-lg md:text-xl text-center leading-relaxed ${bodyTextColor}`}>
                  Menjadi mitra teknologi<br />
                  terpercaya untuk mendukung<br />
                  transformasi digital melalui<br />
                  solusi web dan aplikasi mobile<br />
                  sesuai kebutuhan.
                </p>
              </div>

              {/* Misi */}
              <div className="flex flex-col items-center">
                <h3 className={`text-3xl font-bold mb-6 ${textColor}`}>Misi</h3>
                <ul className={`text-lg md:text-xl text-left list-disc pl-5 space-y-4 ${bodyTextColor}`}>
                  <li>
                    Memberikan solusi digital yang inovatif untuk mendorong efisiensi, produktivitas dan transformasi digital.
                  </li>
                  <li>
                    Terus berinovasi dengan memanfaatkan teknologi terbaru untuk menciptakan dampak positif dalam transformasi digital.
                  </li>
                </ul>
              </div>
            </div>
          </div>

      </main>
      <Footer isDarkMode={isDarkMode} />
    </div>
  );
}