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

export const getWarRoomList = async () => {
  const token = getAuthToken();
  const response = await axios.get(`${API_BASE_URL}/api/war-rooms/list`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const getWarRoomDetail = async (warRoomId) => {
  const token = getAuthToken();
  const response = await axios.get(`${API_BASE_URL}/api/war-rooms/detail/${warRoomId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const updateWarRoomData = async (warRoomId, data) => {
  const token = getAuthToken();
  const response = await axios.put(
    `${API_BASE_URL}/api/war-rooms/update-data/${warRoomId}`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );
  return response.data;
};

export const getWarRoomParticipants = async () => {
  const token = getAuthToken();
  const response = await axios.get(`${API_BASE_URL}/api/war-rooms/participants`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const addSuperTechnician = async (warRoomId, superTechnician) => {
  const token = getAuthToken();
  const response = await axios.put(
    `${API_BASE_URL}/api/war-rooms/add-superTech/${warRoomId}`,
    { superTechnician },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );
  return response.data;
};

export const activateWarRoom = async (warRoomId) => {
  const token = getAuthToken();
  const response = await axios.put(
    `${API_BASE_URL}/api/war-rooms/activate`,
    { warRoomId },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );
  return response.data;
};

export const deleteParticipants = async (warRoomId, userIds) => {
  const token = getAuthToken();
  const response = await axios.delete(
    `${API_BASE_URL}/api/war-rooms/participant/${warRoomId}/delete`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      data: {
        userId: userIds,
      },
    }
  );
  return response.data;
};
