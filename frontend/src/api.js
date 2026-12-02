const API_BASE = "";

async function fetchJson(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    throw new Error(`Request failed (${res.status}): ${path}`);
  }
  return res.json();
}

function withFilters(path, { species, year } = {}) {
  const params = new URLSearchParams();
  if (species) params.set("species", species);
  if (year) params.set("year", String(year));
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export function getFilterOptions() {
  return fetchJson("/api/filters");
}

export function getQuotasByAnimal(filters) {
  return fetchJson(withFilters("/api/quotas-by-animal", filters));
}

export function getQuotasByAnimalOverYears(filters) {
  return fetchJson(withFilters("/api/quotas-by-animal-over-years", filters));
}

export function getDrawRateByAnimalOverYears(filters) {
  return fetchJson(withFilters("/api/draw-rate-by-animal-over-years", filters));
}

export function getHunts(filters) {
  return fetchJson(withFilters("/api/hunts", filters));
}

export function getSuccessByWeapon(filters) {
  return fetchJson(withFilters("/api/success-by-weapon", filters));
}

export function getPrecipitationData(filters) {
  return fetchJson(withFilters("/api/precipitation-data", filters));
}

export function getCoverData(filters) {
  return fetchJson(withFilters("/api/cover-data", filters));
}
