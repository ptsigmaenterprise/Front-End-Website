const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const createFeedback = async (ticketId, feedbackData) => {
  try {
    // Validate all ratings are filled
    const ratings = feedbackData.ratings;
    if (
      ratings.csat === 0 ||
      ratings.speed === 0 ||
      ratings.clarity === 0 ||
      ratings.professionalism === 0 ||
      ratings.effort === 0
    ) {
      throw new Error("Semua rating harus diisi dengan nilai 1-5");
    }

    const body = {
      feedback: {
        id_ticket: ticketId,
        comments: feedbackData.comment || "",
        service_satisfaction: String(feedbackData.ratings.csat),
        response_speed: String(feedbackData.ratings.speed),
        solution_clarity: String(feedbackData.ratings.clarity),
        hostpitality: String(feedbackData.ratings.professionalism),
        ease_of_process: String(feedbackData.ratings.effort),
      },
    };

    const token = localStorage.getItem("jwt_token");
    const headers = {
      "Content-Type": "application/json",
    };
    
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${BASE_URL}/feedback/create`, {
      method: "POST",
      headers: headers,
      body: JSON.stringify(body),
    });

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const message =
        (isJson && (payload?.message || payload?.error)) ||
        (typeof payload === "string" && payload.trim().length > 0
          ? payload
          : "Gagal mengirim feedback");
      throw new Error(message);
    }

    return payload;
  } catch (error) {
    console.error("Error creating feedback:", error);
    throw error;
  }
};

export const checkFeedbackExists = async (ticketId) => {
  try {
    const response = await fetch(`${BASE_URL}/feedback/check/${ticketId}`, {
      method: "GET",
    });

    if (!response.ok) {
      return { exists: false };
    }

    const payload = await response.json();
    return payload;
  } catch {
    return { exists: false };
  }
};
