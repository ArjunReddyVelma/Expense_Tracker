import api from "./api";

export const createGroup = async (groupData) => {
  const response = await api.post("/api/groups", groupData);
  return response.data;
};

export const fetchGroups = async () => {
  const response = await api.get("/api/groups");
  return response.data;
};

export const fetchGroupDetails = async (groupId) => {
  const response = await api.get(`/api/groups/${groupId}`);
  return response.data;
};
