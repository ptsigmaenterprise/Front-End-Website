import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export class UnauthorizedError extends Error {
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

const getAuthToken = () => {
  const token = localStorage.getItem("jwt_token");
  if (!token) {
    throw new UnauthorizedError("Authentication token not found");
  }
  return token;
};

export const getProblemList = async () => {
  const token = getAuthToken();
  const response = await axios.get(`${API_BASE_URL}/api/problems/list`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const getProblemDetail = async (problemId) => {
  const token = getAuthToken();
  const response = await axios.get(`${API_BASE_URL}/api/problems/detail/${problemId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const updateProblem = async (problemId, data) => {
  const token = getAuthToken();
  const formData = new FormData();
  
  // Append all data fields
  Object.keys(data).forEach(key => {
    if (data[key] !== null && data[key] !== undefined) {
      formData.append(key, data[key]);
    }
  });

  const response = await axios.put(
    `${API_BASE_URL}/api/problems/update/${problemId}`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data;
};
