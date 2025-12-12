import React from "react";
import { User, LogOut } from "lucide-react";
import { clearSession } from "../../utils/session.js";

const VARIANT_STYLES = {
  light: {
    button: "text-gray-600 hover:text-indigo-500",
    menu: "bg-white border border-indigo-100 text-gray-700 shadow-xl shadow-indigo-100/50",
    item: "hover:bg-indigo-50",
    divider: "border-indigo-100",
  },
  dark: {
    button: "text-gray-200 hover:text-indigo-300",
    menu: "bg-gray-900 border border-gray-700 text-gray-100 shadow-xl shadow-gray-900/50",
    item: "hover:bg-gray-800",
    divider: "border-gray-800",
  },
};

const defaultLogout = () => {
  clearSession();
  window.location.href = "/login";
};

export default function ProfileMenuButton({
  onLogout,
  variant = "light",
  align = "right",
  showLabel = false,
  label = "Profil",
  displayName,
  extraMenuItems = [],
}) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(() => {
    if (typeof window === "undefined") {
      return false;
    }
    return window.matchMedia("(max-width: 767px)").matches;
  });
  const containerRef = React.useRef(null);

  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.light;
  const resolvedName = displayName || localStorage.getItem("user_name") || "-";
  const resolvedExtraItems = Array.isArray(extraMenuItems)
    ? extraMenuItems
    : [];

  const toggleMenu = () => {
    setIsOpen((prev) => !prev);
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      defaultLogout();
    }
    setIsOpen(false);
  };

  React.useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  React.useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const handleChange = (event) => {
      setIsMobile(event.matches);
    };
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleChange);
    } else {
      mediaQuery.addListener(handleChange);
    }
    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener("change", handleChange);
      } else {
        mediaQuery.removeListener(handleChange);
      }
    };
  }, []);

  const effectiveAlign = isMobile ? "left" : align;

  const renderExtraMenuItem = (item, index) => {
    if (!item || !item.label) {
      return null;
    }

    const { label: itemLabel, href, onClick, icon: ItemIcon } = item;
    const commonProps = {
      key: `${itemLabel}-${index}`,
      className: `w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold transition ${styles.item}`,
      role: "menuitem",
      onClick: (event) => {
        if (typeof onClick === "function") {
          onClick(event);
        }
        setIsOpen(false);
      },
    };

    const content = (
      <>
        {ItemIcon ? <ItemIcon className="h-5 w-5" /> : null}
        <span>{itemLabel}</span>
      </>
    );

    if (href) {
      return (
        <a {...commonProps} href={href}>
          {content}
        </a>
      );
    }

    return (
      <button {...commonProps} type="button">
        {content}
      </button>
    );
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={toggleMenu}
        className={`flex items-center gap-2 focus:outline-none transition ${styles.button}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <User className="h-6 w-6" />
        {showLabel && <span className="text-sm font-semibold">{label}</span>}
      </button>
      {isOpen && (
        <div
          className={`absolute ${
            effectiveAlign === "right" ? "right-0" : "left-0"
          } mt-3 w-52 rounded-2xl py-2 ${styles.menu}`}
          role="menu"
        >
          <div className={`px-4 pb-2 border-b ${styles.divider}`}>
            <p className="text-xs text-gray-400 uppercase tracking-wide">
              Akun
            </p>
            <p className="text-sm font-semibold text-current">{resolvedName}</p>
          </div>
          <a
            href="/profil"
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold transition ${styles.item}`}
            role="menuitem"
          >
            <User className="h-5 w-5" />
            <span>Profil Saya</span>
          </a>
          {resolvedExtraItems.map((item, index) =>
            renderExtraMenuItem(item, index)
          )}
          <button
            type="button"
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold transition ${styles.item}`}
            role="menuitem"
          >
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}
