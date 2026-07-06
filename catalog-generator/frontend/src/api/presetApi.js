import api from "./api";

export async function getPresets() {
  const response = await api.get("/presets");
  return response.data;
}