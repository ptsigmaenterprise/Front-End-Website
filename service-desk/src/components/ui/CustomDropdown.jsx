import React, { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";

export default function CustomDropdown({
  label,
  value,
  options,
  onChange,
  size = "normal",
  isDarkMode = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const paddingClass = size === "short" ? "py-1.5" : "py-2";

  const handleSelect = (optionValue) => {
    onChange({ target: { value: optionValue } });
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const selectedOption = options.find((option) => option.value === value);

  const buttonClasses = isDarkMode
    ? "bg-gray-900 border-indigo-500 text-indigo-100 focus:bg-gray-900"
    : "bg-white border-indigo-500 text-black focus:bg-white";
  const dropdownClasses = isDarkMode
    ? "bg-gray-900 border-indigo-500 text-gray-100"
    : "bg-white border-indigo-500 text-gray-700";
  const optionHoverClasses = isDarkMode
    ? "hover:bg-indigo-900"
    : "hover:bg-indigo-100";

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        className={`appearance-none w-full border-2 ${paddingClass} pl-4 pr-10 text-sm rounded-full focus:outline-none focus:ring-indigo-500 flex justify-between items-center transition-colors duration-200 ${buttonClasses}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>
          <span className="font-bold text-indigo-500">{label}:</span>{" "}
          {selectedOption ? selectedOption.label : ""}
        </span>
        <ChevronDown
          className={`h-4 w-4 transition-transform ml-3 ${
            isOpen ? "rotate-180" : ""
          } ${isDarkMode ? "text-indigo-200" : "text-gray-700"}`}
        />
      </button>
      {isOpen && (
        <div
          className={`absolute z-10 mt-1 w-full rounded-lg shadow-lg max-h-60 overflow-y-auto ${dropdownClasses}`}
        >
          <ul>
            {options.map((option) => (
              <li
                key={option.value}
                className={`px-4 py-2 text-sm cursor-pointer first:rounded-t-lg last:rounded-b-lg ${optionHoverClasses}`}
                onClick={() => handleSelect(option.value)}
              >
                {option.label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
