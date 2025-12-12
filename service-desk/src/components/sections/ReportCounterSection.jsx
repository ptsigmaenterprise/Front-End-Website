import React from "react";
import { getTotalTicketCount } from "../../services/dashboardService.js";

const defaultBackground =
  "url('/images/backgrounds/report-counter-bg.png')";

/**
 * Counter section that fetches total ticket count from API.
 */
export default function ReportCounterSection({
  title = "Jumlah Laporan Sekarang",
  backgroundImage = defaultBackground,
  isDarkMode = false,
}) {
  const [ticketCount, setTicketCount] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    const fetchTicketCount = async () => {
      try {
        setLoading(true);
        const count = await getTotalTicketCount();
        setTicketCount(count);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch ticket count:", err);
        setError(err.message);
        // Fallback to default value on error
        setTicketCount(0);
      } finally {
        setLoading(false);
      }
    };

    fetchTicketCount();
  }, []);

  const titleClass = isDarkMode ? "text-indigo-100" : "text-white";
  const valueClass = isDarkMode ? "text-white" : "text-white";

  // Format number with thousand separators
  const formatNumber = (num) => {
    if (num === null || num === undefined) return "...";
    return num.toLocaleString("id-ID");
  };

  return (
    <section
      className="py-12 text-center transition-colors duration-300"
      style={{
        backgroundImage,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="container mx-auto px-4">
        <h2 className={`text-2xl font-bold mb-4 drop-shadow ${titleClass}`}>
          {title}
        </h2>
        {loading ? (
          <p className={`text-6xl font-bold drop-shadow ${valueClass}`}>...</p>
        ) : error ? (
          <p className={`text-4xl font-bold drop-shadow ${valueClass}`}>
            Data tidak tersedia
          </p>
        ) : (
          <p className={`text-6xl font-bold drop-shadow ${valueClass}`}>
            {formatNumber(ticketCount)}
          </p>
        )}
      </div>
    </section>
  );
}
