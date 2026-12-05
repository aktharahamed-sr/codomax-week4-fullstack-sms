const API_BASE = import.meta.env.VITE_API_URL || "";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || "Request failed");
  }
  return payload;
}

export const studentApi = {
  health: () => request("/api/health"),
  list: (q = "", department = "ALL") => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (department && department !== "ALL") params.set("department", department);
    const qs = params.toString();
    return request(`/api/students${qs ? `?${qs}` : ""}`);
  },
  create: (data) =>
    request("/api/students", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) =>
    request(`/api/students/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id) => request(`/api/students/${id}`, { method: "DELETE" }),
};
