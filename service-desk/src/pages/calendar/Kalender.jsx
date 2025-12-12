import React from "react";
import Navbar from "../../components/layout/Navbar.jsx";
import {
  DEFAULT_LAYOUT,
  getNavbarVariant,
} from "../../data/navbarVariants.jsx";
import { resolveLayoutFromRole } from "../../data/roleLayoutMap.js";
import { Sun, Moon, ChevronLeft, ChevronRight } from "lucide-react";
import CalendarGrid from "../../components/calendar/CalendarGrid.jsx";
import ScheduleModal from "../../components/calendar/ScheduleModal.jsx";
import {
  adaptSchedule,
  normalizeDateKey,
  groupEventsByDate,
} from "../../utils/calendarScheduleHelpers.js";
import { useLogout } from "../../hooks/useLogout.js";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/$/,
  ""
);

export default function Kalender() {
  const handleLogout = useLogout();
  const [layoutKey, setLayoutKey] = React.useState(DEFAULT_LAYOUT);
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
  const [selectedDate, setSelectedDate] = React.useState(() => new Date());
  const [visibleMonth, setVisibleMonth] = React.useState(() => new Date());
  const [events, setEvents] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  React.useEffect(() => {
    const storedRole = localStorage.getItem("user_role");
    setLayoutKey(resolveLayoutFromRole(storedRole));
  }, []);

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
      getNavbarVariant(layoutKey, {
        onLogout: handleLogout,
        toggleDarkMode,
        isDarkMode,
      }),
    [layoutKey, handleLogout, toggleDarkMode, isDarkMode]
  );

  const navActions = React.useMemo(() => {
    return actions;
  }, [actions]);

  React.useEffect(() => {
    const fetchSchedules = async () => {
      const token = localStorage.getItem("jwt_token");
      if (!token) {
        handleLogout();
        return;
      }

      setLoading(true);
      setError(null);

      try {
        if (!API_BASE_URL) {
          throw new Error("Konfigurasi API tidak ditemukan.");
        }

        const response = await fetch(`${API_BASE_URL}/api/schedules/view`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            handleLogout();
            return;
          }
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || "Gagal memuat jadwal.");
        }

        const payload = await response.json();
        const data = Array.isArray(payload.data) ? payload.data : [];
        const adapted = data
          .map(adaptSchedule)
          .filter((event) => event !== null);
        setEvents(adapted);
      } catch (err) {
        console.error("Error fetching schedules:", err);
        setError(
          err.message ||
            "Terjadi kesalahan saat mengambil data jadwal. Silakan coba lagi."
        );
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSchedules();
  }, [handleLogout]);

  const eventsByDate = React.useMemo(() => groupEventsByDate(events), [events]);

  const selectedDateKey = normalizeDateKey(selectedDate);
  const eventsForSelectedDate = eventsByDate[selectedDateKey] || [];
  const todayKey = normalizeDateKey(new Date());

  const getDayAccentStyles = (count) => {
    if (!count || count <= 0) {
      return { container: "", text: "", badge: "" };
    }

    const container = isDarkMode
      ? "bg-indigo-900/40 border border-indigo-500/30 text-indigo-100"
      : "bg-indigo-50 border border-indigo-100 text-indigo-700";
    const badge = isDarkMode
      ? "bg-indigo-800/60 text-indigo-100"
      : "bg-white text-indigo-600 border border-indigo-100";

    return {
      container,
      text: "",
      badge,
    };
  };

  const monthYearLabel = visibleMonth.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  const startOfMonth = React.useMemo(() => {
    return new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
  }, [visibleMonth]);
  const daysInMonth = React.useMemo(() => {
    return new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth() + 1,
      0
    ).getDate();
  }, [visibleMonth]);
  const firstDayIndex = startOfMonth.getDay();

  const calendarCells = React.useMemo(() => {
    const cells = [];
    for (let i = 0; i < firstDayIndex; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day));
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [firstDayIndex, daysInMonth, visibleMonth]);

  const handlePrevMonth = () => {
    setVisibleMonth((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() - 1);
      return newDate;
    });
  };

  const handleNextMonth = () => {
    setVisibleMonth((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + 1);
      return newDate;
    });
  };

  const handleDaySelect = (date) => {
    if (!date) {
      return;
    }
    setSelectedDate(date);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const containerClass = isDarkMode
    ? "bg-gray-950 text-gray-100"
    : "bg-gray-100 text-gray-900";

  const panelClass = isDarkMode
    ? "bg-gray-900/80 border border-gray-800 text-gray-100"
    : "bg-white/90 border border-indigo-100 text-gray-800";

  return (
    <div className={`relative min-h-screen font-sans ${containerClass}`}>
      <div
        className={`absolute inset-0 ${isDarkMode ? "opacity-30" : "opacity-100"}`}
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "cover",
          backgroundAttachment: "scroll",
        }}
      >
        <div
          className="absolute bottom-0 left-0 w-full h-1/3"
          style={{
            background: isDarkMode
              ? "linear-gradient(to top, rgba(17, 24, 39, 0.95), transparent)"
              : "linear-gradient(to top, rgba(79, 70, 229, 0.85), transparent)",
          }}
        ></div>
      </div>

      <div className="relative z-10">
        <Navbar
          links={links}
          actions={navActions}
          activeLink="/kalender"
          isDarkMode={isDarkMode}
        />

        <main className="container mx-auto px-4 pt-8 pb-16 space-y-8">
          <div className="text-center">
            <h1
              className={`text-5xl font-bold ${
                isDarkMode ? "text-indigo-300" : "text-indigo-600"
              }`}
            >
              Kalender Penugasan
            </h1>
          </div>

          <section>
            <div className={`rounded-3xl p-8 shadow-2xl ${panelClass}`}>
              <div className="flex items-center justify-between mb-6">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-3 rounded-full bg-indigo-500 text-white hover:bg-indigo-600 transition-colors"
                  aria-label="Bulan sebelumnya"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <div className="text-center">
                  <p className="text-3xl font-bold">{monthYearLabel}</p>
                </div>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-3 rounded-full bg-indigo-500 text-white hover:bg-indigo-600 transition-colors"
                  aria-label="Bulan selanjutnya"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <CalendarGrid
                calendarCells={calendarCells}
                eventsByDate={eventsByDate}
                selectedDateKey={normalizeDateKey(selectedDate)}
                todayKey={todayKey}
                isDarkMode={isDarkMode}
                onDaySelect={handleDaySelect}
                getDayAccentStyles={getDayAccentStyles}
                className=""
              />
            </div>
          </section>
        </main>
      </div>

      <ScheduleModal
        isOpen={isModalOpen}
        onClose={closeModal}
        selectedDate={selectedDate}
        isDarkMode={isDarkMode}
        events={eventsForSelectedDate}
        loading={loading}
      />
    </div>
  );
}
