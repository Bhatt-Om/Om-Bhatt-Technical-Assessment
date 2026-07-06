import api from "./api";

export async function createCatalog(data) {
  const response = await api.post("/catalogs", data);
  return response.data;
}

export async function getCatalogs(searchTerm = "") {
  const url = searchTerm ? `/catalogs?search=${searchTerm}` : `/catalogs`;
  const response = await api.get(url);
  return response.data;
}

export async function deleteCatalog(id) {
  const response = await api.delete(`/catalogs/${id}`);
  return response.data;
}

export async function getCatalog(id) {
  const response = await api.get(`/catalogs/${id}`);
  return response.data;
}

export async function updateCatalog(id, payload) {
  const response = await api.put(
    `/catalogs/${id}`,
    payload
  );

  return response.data;
}