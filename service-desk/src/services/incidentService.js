const API_URL = `${import.meta.env.VITE_API_BASE_URL}/api`;

export const createIncident = async (data, token) => {
  try {
    const response = await fetch(`${API_URL}/incidents/create`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: data,
    });

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const message =
        (isJson && (payload?.message || payload?.error)) ||
        (typeof payload === "string" && payload.trim().length > 0
          ? payload
          : "Network response was not ok");
      throw new Error(message);
    }

    return payload;
  } catch (error) {
    console.error("Error creating incident:", error);
    throw error;
  }
};
