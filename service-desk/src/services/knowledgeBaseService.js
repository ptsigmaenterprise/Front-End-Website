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

export const getArticles = async () => {
  const response = await axios.get(`${API_BASE_URL}/knowledge-base/list-article`);
  return response.data;
};

export const getManageArticles = async () => {
  const token = getAuthToken();
  const response = await axios.get(`${API_BASE_URL}/api/knowledge-base/manage-list`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const createArticle = async (articleData) => {
  const token = getAuthToken();
  const response = await axios.post(`${API_BASE_URL}/api/knowledge-base/create`, articleData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  return response.data;
};

export const getArticleById = async (id) => {
  const response = await axios.get(`${API_BASE_URL}/knowledge-base/article-detail/${id}`);
  return response.data;
};

export const updateArticle = async (id, articleData) => {
  const token = getAuthToken();
  const response = await axios.put(`${API_BASE_URL}/api/knowledge-base/update-data/${id}`, articleData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  return response.data;
};

export const deleteArticle = async (articleId) => {
  const token = getAuthToken();
  const response = await axios.delete(`${API_BASE_URL}/api/knowledge-base/delete/${articleId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};
