import React from "react";
import { Link } from "react-router-dom";

export default function Navbar({
  links,
  activeLink,
  actions,
  isDarkMode = false,
  useFixed = false,
}) {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [openDropdownIndex, setOpenDropdownIndex] = React.useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      const offset = window.scrollY;
      setIsScrolled(offset > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  React.useEffect(() => {
    if (openDropdownIndex === null) {
      return undefined;
    }
    const handleClickOutside = () => {
      setOpenDropdownIndex(null);
    };
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [openDropdownIndex]);

  React.useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [activeLink]);

  const toggleDropdown = (event, index) => {
    event.stopPropagation();
    setOpenDropdownIndex((prev) => (prev === index ? null : index));
  };

  const closeDropdown = () => {
    setOpenDropdownIndex(null);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const handleNavItemClick = () => {
    closeDropdown();
    setIsMobileMenuOpen(false);
  };

  const headerBackgroundClass = isScrolled
    ? isDarkMode
      ? "bg-gray-900/80 border-b border-gray-800 backdrop-blur-md shadow-lg"
      : "bg-white/80 backdrop-blur-md shadow-lg"
    : "bg-transparent";

  const navContainerClass = isDarkMode
    ? "bg-gray-900 border border-gray-800 text-gray-100"
    : "bg-white border border-white text-gray-700";

  const navTextClass = isDarkMode ? "text-gray-200" : "text-gray-700";
  const navHoverClass = isDarkMode
    ? "hover:text-indigo-300"
    : "hover:text-indigo-500";
  const navActiveClass = isDarkMode
    ? "text-indigo-300 border-b-2 border-indigo-400"
    : "text-indigo-500 border-b-2 border-indigo-500";
  const dropdownBackgroundClass = isDarkMode
    ? "bg-gray-900 border border-gray-700"
    : "bg-white border border-indigo-100";
  const dropdownItemHover = isDarkMode
    ? "hover:bg-gray-800"
    : "hover:bg-indigo-50";
  const dropdownItemInactive = isDarkMode ? "text-gray-200" : "text-gray-700";
  const dropdownItemActive = isDarkMode
    ? "text-indigo-300"
    : "text-indigo-600";
  const mobileMenuContainerClass = isDarkMode
    ? "bg-gray-900 border border-gray-800 text-gray-100"
    : "bg-white border border-indigo-100 text-gray-700";
  const mobileDividerClass = isDarkMode ? "border-gray-800" : "border-indigo-100";
  const mobileNavActiveClass = isDarkMode ? "text-indigo-300" : "text-indigo-600";

  const positionClass = useFixed
    ? "fixed top-0 left-0 right-0 w-full"
    : "sticky top-0";

  return (
    <header
      className={`${positionClass} z-50 transition-all duration-300 py-6 ${headerBackgroundClass}`}
    >
      <div className="container mx-auto flex justify-center items-center px-4 md:px-0">
        <div
          className={`w-full md:w-auto flex items-center justify-between md:justify-start gap-4 md:gap-8 py-3 px-4 md:px-6 rounded-full shadow-xl transition-colors duration-300 ${navContainerClass}`}
        >
          <img
            src="/images/logos/sedia-logo.png"
            alt="Sedia Logo"
            className="h-10 w-auto"
          />
          <nav className="hidden md:flex space-x-8">
            {links.map((link, index) => {
              // Handle regular anchor tags
              if (link.to && link.to.startsWith("#")) {
                return (
                  <a
                    key={link.text}
                    href={link.to}
                    className={`font-semibold transition-colors duration-200 ${navTextClass} ${navHoverClass}`}
                  >
                    {link.text}
                  </a>
                );
              }
              if (link.children && link.children.length > 0) {
                const isActive =
                  openDropdownIndex === index ||
                  link.children.some((child) => child.to === activeLink);
                return (
                  <div key={link.text} className="relative">
                    <button
                      type="button"
                      onClick={(event) => toggleDropdown(event, index)}
                      className={`font-semibold flex items-center space-x-2 transition-colors duration-200 ${
                        isActive
                          ? `${navActiveClass} pb-1`
                          : `${navTextClass} ${navHoverClass}`
                      }`}
                    >
                      <span>{link.text}</span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-4 w-4 transition-transform ${
                          openDropdownIndex === index ? "rotate-180" : ""
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>
                    {openDropdownIndex === index && (
                      <div
                        className={`absolute left-1/2 -translate-x-1/2 mt-3 w-48 rounded-xl shadow-xl py-2 z-50 ${dropdownBackgroundClass}`}
                      >
                        {link.children.map((child) => (
                          <Link
                            key={child.to}
                            to={child.to}
                            className={`block px-4 py-2 text-sm font-semibold transition-colors duration-200 ${
                              activeLink === child.to
                                ? dropdownItemActive
                                : `${dropdownItemInactive} ${dropdownItemHover}`
                            }`}
                            onClick={closeDropdown}
                          >
                            {child.text}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }
              // Handle React Router Links
              const IconComponent = link.icon;
              const ariaLabel = link.ariaLabel || link.text || "Navigasi";
              const isIconOnly = Boolean(link.iconOnly && IconComponent);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  aria-label={ariaLabel}
                  className={`font-semibold transition-colors duration-200 flex items-center ${
                    isIconOnly ? "justify-center" : "gap-2"
                  } ${
                    activeLink === link.to
                      ? navActiveClass
                      : `${navTextClass} ${navHoverClass}`
                  }`}
                >
                  {IconComponent && (
                    <IconComponent className="h-5 w-5" aria-hidden="true" />
                  )}
                  {isIconOnly ? (
                    <span className="sr-only">{ariaLabel}</span>
                  ) : (
                    link.text
                  )}
                </Link>
              );
            })}
          </nav>
          {actions && <div className="hidden md:flex md:items-center">{actions}</div>}
          <button
            type="button"
            className={`md:hidden ml-auto p-2 rounded-full transition ${navTextClass} ${navHoverClass}`}
            onClick={toggleMobileMenu}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
          >
            <span className="sr-only">Open menu</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.6}
            >
              <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
      {isMobileMenuOpen && (
        <div className="md:hidden mt-4 px-4">
          <div
            className={`rounded-3xl shadow-2xl p-6 space-y-4 ${mobileMenuContainerClass}`}
          >
            <div className="flex flex-col space-y-3">
              {links.map((link, index) => {
                if (link.to && link.to.startsWith("#")) {
                  return (
                    <a
                      key={link.text}
                      href={link.to}
                      className={`font-semibold block transition-colors duration-200 ${navTextClass} ${navHoverClass}`}
                      onClick={handleNavItemClick}
                    >
                      {link.text}
                    </a>
                  );
                }
                if (link.children && link.children.length > 0) {
                  const isActive =
                    openDropdownIndex === index ||
                    link.children.some((child) => child.to === activeLink);
                  return (
                    <div key={link.text} className="flex flex-col">
                      <button
                        type="button"
                        onClick={(event) => toggleDropdown(event, index)}
                        className={`font-semibold flex items-center justify-between transition-colors duration-200 ${navTextClass} ${navHoverClass}`}
                      >
                        <span>{link.text}</span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className={`h-4 w-4 transition-transform ${
                            isActive ? "rotate-180" : ""
                          }`}
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </button>
                      {isActive && (
                        <div className="mt-2 ml-4 space-y-2">
                          {link.children.map((child) => (
                            <Link
                              key={child.to}
                              to={child.to}
                              className={`block text-sm font-semibold transition-colors duration-200 ${
                                activeLink === child.to
                                  ? dropdownItemActive
                                  : `${dropdownItemInactive} ${dropdownItemHover}`
                              }`}
                              onClick={handleNavItemClick}
                            >
                              {child.text}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }
                const IconComponent = link.icon;
                const ariaLabel = link.ariaLabel || link.text || "Navigasi";
                const isIconOnly = Boolean(link.iconOnly && IconComponent);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    aria-label={ariaLabel}
                    className={`font-semibold block transition-colors duration-200 flex items-center ${
                      isIconOnly ? "justify-start" : "gap-2"
                    } ${
                      activeLink === link.to
                        ? mobileNavActiveClass
                        : `${navTextClass} ${navHoverClass}`
                    }`}
                    onClick={handleNavItemClick}
                  >
                    {IconComponent && (
                      <IconComponent className="h-5 w-5" aria-hidden="true" />
                    )}
                    {isIconOnly ? (
                      <span className="sr-only">{ariaLabel}</span>
                    ) : (
                      link.text
                    )}
                  </Link>
                );
              })}
            </div>
            {actions && (
              <div className={`pt-4 border-t ${mobileDividerClass}`}>
                {actions}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
