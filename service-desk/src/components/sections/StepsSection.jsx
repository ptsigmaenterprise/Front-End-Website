import React from "react";

/**
 * Horizontal steps section with circular icons and descriptive text.
 */
export default function StepsSection({
  items = [],
  ctaLabel,
  ctaHref = "#",
  backgroundClassName = "bg-indigo-500",
  isDarkMode = false,
}) {
  const circleBackground = isDarkMode ? "bg-white/40" : "bg-white/25";
  const textClass = isDarkMode ? "text-indigo-50" : "text-indigo-100";

  return (
    <section
      className={`${backgroundClassName} py-20 transition-colors duration-300`}
      style={{
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)",
        maskImage:
          "linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)",
      }}
    >
      <div className="container mx-auto px-4">
        <div
          className={`grid grid-cols-1 md:grid-cols-5 gap-8 text-center ${textClass}`}
        >
          {items.map((item, index) => {
            const isObject = typeof item === "object" && item !== null;
            const title = isObject ? item.title : null;
            const description = isObject ? item.description : item;
            const Icon = isObject ? item.icon : null;

            return (
              <div key={index}>
                <div
                  className={`w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center ${circleBackground}`}
                >
                  {Icon && <Icon className="w-8 h-8 text-white" />}
                </div>
                {title && (
                  <h3 className="font-bold text-lg mb-2 text-white">{title}</h3>
                )}
                <p className="text-sm opacity-90">{description}</p>
              </div>
            );
          })}
        </div>
        {ctaLabel && (
          <div className="text-center mt-12">
            <a
              href={ctaHref}
              className="border-2 font-bold border-white text-white px-6 py-3 rounded-full hover:bg-white hover:text-indigo-500 shadow-lg uppercase tracking-wide"
            >
              {ctaLabel}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
