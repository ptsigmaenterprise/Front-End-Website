import React from "react";
import { Calendar as CalendarIcon, MapPin, Clock } from "lucide-react";
import { getStatusClass } from "../../utils/statusColors.js";

export default function ScheduleCard({ event, isDarkMode }) {
  return (
    <div
      className={`rounded-2xl border px-4 py-3 flex flex-col gap-2 ${
        isDarkMode
          ? "bg-gray-900 border-gray-800 text-gray-100"
          : "bg-white border-indigo-100 text-gray-800"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-indigo-400 font-semibold">
            {event.type}
          </p>
          <p className="text-lg font-semibold">{event.title}</p>
        </div>
        <span className={getStatusClass(event.status, "solid")}>
          {event.status}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <div className="inline-flex items-center gap-1">
          <CalendarIcon className="h-4 w-4 text-indigo-400" />
          <span>{event.code}</span>
        </div>
        <div className="inline-flex items-center gap-1">
          <MapPin className="h-4 w-4 text-indigo-400" />
          <span>{event.location}</span>
        </div>
        <div className="inline-flex items-center gap-1">
          <Clock className="h-4 w-4 text-indigo-400" />
          <span>Prioritas: {event.priority}</span>
        </div>
      </div>
    </div>
  );
}
