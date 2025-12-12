import React from "react";
import { Search } from "lucide-react";

const defaultIllustration = "/images/illustrations/hero-illustration.png";

/**
 * Generic hero section used across landing style pages.
 */
export default function HeroSection({
  title = "",
  subtitle = "",
  illustrationSrc = defaultIllustration,
  searchPlaceholder = "Cari Pertanyaan Anda...",
  searchButtonLabel = "Cari",
  onSearch,
  isDarkMode = false,
}) {
  const [searchValue, setSearchValue] = React.useState("");

  const titleLines = React.useMemo(() => title.split("\n"), [title]);
  const subtitleLines = React.useMemo(() => subtitle.split("\n"), [subtitle]);

  const handleSearch = () => {
    if (onSearch) {
      onSearch(searchValue);
    }
  };

  const titleColorClass = isDarkMode ? "text-indigo-300" : "text-indigo-500";
  const subtitleColorClass = isDarkMode ? "text-indigo-200" : "text-indigo-500";
  const searchIconColor = isDarkMode ? "text-indigo-300" : "text-indigo-500";
  const inputClasses = isDarkMode
    ? "bg-gray-900 border-gray-700 text-gray-100 placeholder-gray-400"
    : "bg-white border-indigo-500 text-gray-900 placeholder-gray-500";

  return (
    <section
      className={`bg-transparent h-full flex items-center transition-colors duration-300 ${
        isDarkMode ? "text-gray-100" : "text-gray-900"
      }`}
    >
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center">
        <div className="w-full md:w-1/4 mt-8 md:mt-0 flex justify-center md:block relative">
          <div className="absolute inset-0 flex justify-center md:justify-end items-center">
            <div className="w-full max-w-[250px] md:max-w-none aspect-square rounded-full bg-indigo-500/60 blur-2xl scale-110"></div>
          </div>
          <img
            src={illustrationSrc}
            alt="Layanan Aspirasi dan Pengaduan"
            className="w-3/4 max-w-[180px] mx-auto md:ml-auto md:w-full md:max-w-none relative z-10"
          />
        </div>
        <div className="w-full md:w-3/4 md:pl-4 md:pr-16 text-center md:text-right">
          <h1
            className={`text-3xl md:text-5xl font-bold mb-4 leading-tight ${titleColorClass}`}
          >
            {titleLines.map((line, index) => (
              <React.Fragment key={`${line}-${index}`}>
                {line}
                {index < titleLines.length - 1 && <br />}
              </React.Fragment>
            ))}
          </h1>
          <p className={`text-lg md:text-2xl mb-8 ${subtitleColorClass}`}>
            {subtitleLines.map((line, index) => (
              <React.Fragment key={`${line}-${index}`}>
                {line}
                {index < subtitleLines.length - 1 && <br />}
              </React.Fragment>
            ))}
          </p>
          <div className="max-w-lg mx-auto md:ml-auto md:mr-0">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2">
                <Search className={`h-5 w-5 ${searchIconColor}`} />
              </span>
              <input
                type="text"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                className={`w-full py-3 pl-12 pr-24 rounded-full border focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-300 ${inputClasses}`}
                placeholder={searchPlaceholder}
              />
              <button
                type="button"
                onClick={handleSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-indigo-500 text-white px-6 py-2 rounded-full hover:bg-indigo-600"
              >
                {searchButtonLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
