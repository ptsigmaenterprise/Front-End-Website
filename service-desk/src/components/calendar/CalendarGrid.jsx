import React from "react";
import { daysOfWeek, normalizeDateKey } from "../../utils/calendarScheduleHelpers.js";

export default function CalendarGrid({
  calendarCells,
  eventsByDate,
  selectedDateKey,
  todayKey,
  isDarkMode,
  onDaySelect,
  getDayAccentStyles,
  className = "",
}) {
  const cellBorderClass = isDarkMode
    ? "border border-gray-700"
    : "border border-indigo-100";
  const outerBorderClass = isDarkMode
    ? "border border-gray-700"
    : "border border-indigo-100";

  // Helper untuk singkatan hari (Sen, Sel, Rab...)
  const shortDays = daysOfWeek.map(day => day.substring(0, 3));

  return (
    <div className={className}>
      {/* Header Hari Responsive */}
      <div className="grid grid-cols-7 gap-1 md:gap-4 text-center text-xs md:text-sm font-semibold uppercase tracking-wide mb-2 md:mb-4">
        {daysOfWeek.map((day, index) => (
          <React.Fragment key={day}>
            {/* Mobile: Singkatan */}
            <span className="text-indigo-400 block md:hidden">
              {shortDays[index]}
            </span>
            {/* Desktop: Nama Lengkap */}
            <span className="text-indigo-400 hidden md:block">
              {day}
            </span>
          </React.Fragment>
        ))}
      </div>

      <div className={`rounded-2xl overflow-hidden ${outerBorderClass}`}>
        <div className="grid grid-cols-7 gap-0">
          {calendarCells.map((date, index) => {
            if (!date) {
              return (
                <div
                  key={`empty-${index}`}
                  className={`h-20 md:h-32 ${cellBorderClass} ${
                    isDarkMode ? "bg-gray-900" : "bg-white"
                  }`}
                />
              );
            }
            const dateKey = normalizeDateKey(date);
            const dayEvents = eventsByDate[dateKey] || [];
            const eventCount = dayEvents.length;
            const isSelected = selectedDateKey === dateKey;

            const baseClass = isSelected
              ? "bg-indigo-500 text-white shadow-lg"
              : isDarkMode
              ? "bg-gray-800 text-gray-200"
              : "bg-white text-gray-700 shadow";

            const accentStyles = getDayAccentStyles(eventCount);
            const accentContainer = isSelected ? "" : accentStyles.container;
            const accentText = isSelected ? "" : accentStyles.text;
            const accentBadge = isSelected ? "" : accentStyles.badge;
            const isToday = dateKey === todayKey;
            const todayClass = isToday
              ? isDarkMode
                ? "border-indigo-400"
                : "border-indigo-500"
              : "";

            const previewEvents = dayEvents.slice(0, 2);
            const remainingCount = eventCount - previewEvents.length;

            return (
              <div
                key={dateKey}
                className={`relative p-1 md:p-4 transition-all h-20 md:h-32 ${baseClass} ${accentContainer} ${cellBorderClass} ${todayClass}`}
              >
                <button
                  type="button"
                  onClick={() => onDaySelect(date)}
                  className="flex flex-col items-center md:items-start gap-1 md:gap-2 w-full h-full focus:outline-none"
                >
                  <span className={`text-sm md:text-2xl font-bold ${accentText}`}>
                    {date.getDate()}
                  </span>
                  
                  {eventCount > 0 && (
                    <>
                      {/* Mobile View: Dot Indicator */}
                      <div className="flex md:hidden gap-1 flex-wrap justify-center">
                        {dayEvents.slice(0, 3).map((_, i) => (
                           <div key={i} className={`w-1.5 h-1.5 rounded-full ${isSelected ? "bg-white" : "bg-indigo-500"}`}></div>
                        ))}
                        {eventCount > 3 && <span className="text-[8px] leading-none">+</span>}
                      </div>

                      {/* Desktop View: Full Event List */}
                      <div className="hidden md:block space-y-1 w-full text-left overflow-hidden">
                        {previewEvents.map((event) => (
                          <div
                            key={event.id}
                            className={`text-[11px] font-semibold rounded-full px-2 py-1 truncate ${
                              accentBadge ||
                              (isSelected
                                ? "bg-white/20 text-white"
                                : isDarkMode
                                ? "bg-indigo-900/60 text-indigo-100"
                                : "bg-indigo-50 text-indigo-700")
                            }`}
                          >
                            {event.code} • {event.type}
                          </div>
                        ))}
                        {remainingCount > 0 && (
                          <div
                            className={`text-[11px] font-semibold ${
                              accentText ||
                              (isSelected ? "text-white/90" : "text-indigo-400")
                            }`}
                          >
                            +{remainingCount} lainnya
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
