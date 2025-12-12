import React from "react";

export default function Footer({ isDarkMode = false, layout }) {
  const baseBackgroundStyle = {
    backgroundImage: "url('/images/backgrounds/bg-footer.png')",
    backgroundPosition: "top",
    backgroundRepeat: "no-repeat",
    backgroundSize: "cover",
  };
  const footerStyle = isDarkMode
    ? {
        ...baseBackgroundStyle,
        backgroundColor: "#020617",
        filter: "brightness(0.7)",
      }
    : baseBackgroundStyle;
  const textAccentClass = isDarkMode ? "text-indigo-200" : "text-indigo-500";
  const linkHoverClass = isDarkMode
    ? "hover:text-indigo-100"
    : "hover:text-indigo-500";
  const borderClass = isDarkMode ? "border-indigo-800" : "border-indigo-500";

  const profileLink = layout ? `/profil-perusahaan?layout=${layout}` : "/profil-perusahaan";

  // Dynamic Links Logic
  const isInternal = layout && layout !== "masyarakat";
  const dashboardLink = isInternal ? `/${layout}` : "/";
  const ticketLink = isInternal ? `/${layout}/tiket-saya` : "/cari-tiket";
  const articleLink = `/artikel?layout=${layout || "masyarakat"}`;
  const complaintLink = "/";

  return (
    <footer
      className={`global-footer pt-20 pb-4 transition-colors duration-300 ${
        isDarkMode ? "text-gray-200" : "text-white"
      }`}
      style={footerStyle}
    >
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Column 1: Logo and Description */}
          <div>
            <img
              src="/images/logos/sedia-logo-full.png"
              alt="Sedia Logo"
              className="h-10 w-auto mb-4"
            />
            <p className={textAccentClass}>
              SEDIA (Service Desk Insiden Aplikasi) berfungsi untuk mempercepat
              proses penanganan insiden dan permintaan layanan teknologi
              informasi di lingkungan pemerintah daerah...
            </p>
          </div>
          {/* Column 2: Empty */}
          <div></div>
          {/* Column 3: Links */}
          <div className={`md:pt-14 ${textAccentClass}`}>
            <h3 className={`font-bold text-lg mb-4 ${textAccentClass}`}>
              Layanan Kami
            </h3>
            <ul>
              <li className="mb-2">
                <a href={dashboardLink} className={`${linkHoverClass} hover:underline`}>
                  Dashboard
                </a>
              </li>
              <li className="mb-2">
                <a href={ticketLink} className={`${linkHoverClass} hover:underline`}>
                  Tiket
                </a>
              </li>
              <li className="mb-2">
                <a href={articleLink} className={`${linkHoverClass} hover:underline`}>
                  Artikel
                </a>
              </li>
              <li>
                <a href={complaintLink} className={`${linkHoverClass} hover:underline`}>
                  Pengaduan
                </a>
              </li>
            </ul>
          </div>
          {/* Column 4: Links */}
          <div className={`md:pt-14 ${textAccentClass}`}>
            <h3 className={`font-bold text-lg mb-4 ${textAccentClass}`}>
              Kontak
            </h3>
            <ul>
              <li className="mb-2 ">
                <a href="/" className={`${linkHoverClass} hover:underline`}>
                  Home
                </a>
              </li>
              <li className="mb-2 ">
                <a href={profileLink} className={`${linkHoverClass} hover:underline`}>
                  Tentang Kami
                </a>
              </li>
              <li>
                <a href="#" className={`${linkHoverClass} hover:underline`}>
                  Sosial Media
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className={`text-center mt-8 border-t pt-4 ${borderClass}`}>
          <p className={`font-semibold ${textAccentClass}`}>
            &copy; {new Date().getFullYear()} PT. Sigma Developer.
          </p>
        </div>
      </div>
    </footer>
  );
}
