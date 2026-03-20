// ── Save after login ──
export const saveAuth = (token, role, name) => {
  localStorage.setItem("token", token);
  localStorage.setItem("role", role);
  if (name) localStorage.setItem("userName", name);
};

// ── Get token ──
export const getToken = () => localStorage.getItem("token");

// ── Get role ──
export const getRole = () => localStorage.getItem("role");

// ── Get name (decode from token if not stored) ──
export const getUserName = () => {
  const stored = localStorage.getItem("userName");
  if (stored) return stored;
  // fallback: decode JWT
  try {
    const token = localStorage.getItem("token");
    if (!token) return "User";
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.name || "User";
  } catch {
    return "User";
  }
};

// ── Logout ──
export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("userName");
};