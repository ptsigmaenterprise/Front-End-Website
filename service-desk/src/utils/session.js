import { decodeJwt } from "./jwt.js";

const SESSION_KEYS = ["jwt_token", "user_role", "user_name", "user_profile", "user_id"];

const hasLocalStorage = () => {
  try {
    return typeof localStorage !== "undefined";
  } catch (error) {
    return false;
  }
};

export const clearSession = () => {
  if (!hasLocalStorage()) {
    return;
  }
  SESSION_KEYS.forEach((key) => {
    localStorage.removeItem(key);
  });
};

export const getSessionValue = (key, fallback = null) => {
  if (!hasLocalStorage()) {
    return fallback;
  }
  const value = localStorage.getItem(key);
  return value ?? fallback;
};

export const checkSessionExpiration = () => {
  if (!hasLocalStorage()) return;

  const token = localStorage.getItem("jwt_token");
  if (!token) return;

  try {
    const decoded = decodeJwt(token);
    if (decoded && decoded.exp) {
      // exp is in seconds, Date.now() is in milliseconds
      const currentTime = Math.floor(Date.now() / 1000);
      
      // Check if expired
      if (decoded.exp < currentTime) {
        console.warn("Session expired. Clearing local storage.");
        clearSession();
        window.location.href = "/login"; // Force redirect to login
      } else {
        // Optional: Check if expired in > 24 hours (86400 seconds) just in case token is too long lived
        // But usually trusting 'exp' from server is enough.
        // If you want to force 24h limit client-side regardless of token:
        // You would need to store 'login_timestamp' on login and check against that.
      }
    }
  } catch (error) {
    console.error("Error checking session expiration:", error);
    // If token is invalid/malformed, better to clear it
    clearSession(); 
  }
};

export { SESSION_KEYS };
