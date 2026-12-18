import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

export const extractErrorMessage = (err) => {
  const data = err?.response?.data;
  if (data?.details?.length) {
    return data.details.map((d) => `${d.field}: ${d.message}`).join(" • ");
  }
  return data?.error || err?.message || "Something went wrong. Please try again.";
};

export const fetchStats = async () => {
  const { data } = await api.get("/incidents/stats");
  return data;
};

export const fetchIncidents = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v != null)
  );
  const { data } = await api.get("/incidents", { params: cleanParams });
  return data.data;
};

export const createIncident = async (payload) => {
  const { data } = await api.post("/incidents", payload);
  return data;
};

export const updateIncident = async (id, payload) => {
  const { data } = await api.patch(`/incidents/${id}`, payload);
  return data;
};

export const addIncidentNote = async (id, payload) => {
  const { data } = await api.post(`/incidents/${id}/notes`, payload);
  return data;
};

export const deleteIncident = async (id) => {
  const { data } = await api.delete(`/incidents/${id}`);
  return data;
};