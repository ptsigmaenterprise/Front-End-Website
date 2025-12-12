import React from "react";

/**
 * Displays metric cards for connected instances/organizations.
 */
export default function ConnectedInstancesSection({
  title = "Instansi Terhubung",
  items = [],
  ctaHref,
  ctaLabel,
  isDarkMode = false,
}) {
  const sectionBackground = isDarkMode ? "bg-gray-900" : "bg-gray-100";
  const titleClass = isDarkMode ? "text-gray-100" : "text-gray-800";
  const descriptionClass = isDarkMode ? "text-gray-300" : "text-gray-600";
  const valueClass = isDarkMode ? "text-indigo-300" : "text-indigo-500";
  const buttonClasses = isDarkMode
    ? "border-indigo-300 text-indigo-100 hover:bg-indigo-500 hover:text-white"
    : "border-indigo-500 text-indigo-500 hover:bg-indigo-500 hover:text-white";

  return (
    <section
      className={`${sectionBackground} py-20 transition-colors duration-300`}
    >
      <div className="container mx-auto px-4 text-center">
        <h2 className={`text-2xl font-bold mb-12 ${titleClass}`}>{title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {items.map(({ value, description }, index) => (
            <div key={`${value}-${index}`}>
              <p className={`text-5xl font-bold mb-4 ${valueClass}`}>{value}</p>
              <p className={descriptionClass}>{description}</p>
            </div>
          ))}
        </div>
        {ctaHref && ctaLabel && (
          <div className="text-center mt-12">
            <a
              href={ctaHref}
              className={`border-2 font-bold px-6 py-3 rounded-full uppercase tracking-wide transition-colors duration-300 ${buttonClasses}`}
            >
              {ctaLabel}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
