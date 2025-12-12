export const formatDuration = (endDate) => {
  if (!endDate) return "-";

  const now = new Date();
  const end = new Date(endDate);
  const diff = end.getTime() - now.getTime();

  if (diff < 0) {
    return "Melebihi estimasi";
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  let result = "";
  if (days > 0) {
    result += `${days} Hari `;
  }
  if (hours > 0) {
    result += `${hours} jam`;
  }

  if (result.trim() === "") {
    return "Kurang dari 1 jam";
  }

  return result.trim();
};

export const formatDate = (dateString) => {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};
