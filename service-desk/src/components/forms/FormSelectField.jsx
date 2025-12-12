import React, { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";

export default function FormSelectField({
  name,
  value,
  onChange,
  placeholder,
  options,
  isDarkMode = false,
  required = false,
  ...rest
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleSelect = (optionValue) => {
    onChange({ target: { name, value: optionValue } });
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

  const baseTextColor = isDarkMode ? "text-slate-50" : "text-gray-800";
  const placeholderColor = isDarkMode ? "text-slate-400" : "text-gray-400";
  const buttonClasses = isDarkMode
    ? "bg-gray-900 border-gray-700 text-slate-50"
    : "bg-white border-indigo-500 text-gray-800";
  const dropdownClasses = isDarkMode
    ? "bg-gray-900 border-gray-700 text-slate-50"
    : "bg-white border-indigo-500 text-gray-800";
  const optionHoverClasses = isDarkMode
    ? "hover:bg-gray-800"
    : "hover:bg-indigo-50";
  const chevronColor = isDarkMode ? "text-gray-200" : "text-gray-700";

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none transition-colors duration-300 text-left flex justify-between items-center ${buttonClasses} ${
          value ? baseTextColor : placeholderColor
        }`}
        {...rest}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-5 w-5 flex-shrink-0 transition-transform ${
            isOpen ? "rotate-180" : ""
          } ${chevronColor}`}
        />
      </button>
      <select
        className="absolute inset-0 opacity-0 pointer-events-none"
        tabIndex={-1}
        aria-hidden="true"
        name={name}
        value={value || ""}
        required={required}
        onChange={(e) => handleSelect(e.target.value)}
      >
        <option value="" disabled>
          {placeholder || "Pilih opsi"}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {isOpen && (
        <div
          className={`absolute z-20 mt-1 w-full rounded-lg shadow-lg border max-h-48 overflow-y-auto ${dropdownClasses}`}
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
