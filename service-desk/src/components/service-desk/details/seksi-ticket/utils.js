export const isRejectedStatus = (status) => {
  if (!status) return false;
  const normalized = status.toString().toLowerCase();
  return normalized === "ditolak" || normalized === "rejected";
};
