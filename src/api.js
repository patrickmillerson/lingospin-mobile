import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE } from "./config";

const DJOSER = {
  register: "auth/users/",
  login: "auth/jwt/create/",
  refresh: "auth/jwt/refresh/",
  verifyToken: "auth/jwt/verify/",
  me: "auth/users/me/",
  resetPassword: "auth/users/reset_password/",
  resetPasswordConfirm: "auth/users/reset_password_confirm/",
  resendActivation: "auth/users/resend_activation/",
  activation: "auth/users/activation/",
};

const api = axios.create({ baseURL: `${API_BASE}/api/` });

const ACCESS_KEY = "ls_jwt";
const REFRESH_KEY = "ls_refresh";

async function getAccess() { return AsyncStorage.getItem(ACCESS_KEY); }
async function getRefresh() { return AsyncStorage.getItem(REFRESH_KEY); }
async function setTokens({ access, refresh }) {
  if (access) await AsyncStorage.setItem(ACCESS_KEY, access);
  if (refresh) await AsyncStorage.setItem(REFRESH_KEY, refresh);
}
export async function clearTokens() {
  await AsyncStorage.multiRemove([ACCESS_KEY, REFRESH_KEY]);
}

// Attach token
api.interceptors.request.use(async (config) => {
  const token = await getAccess();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Refresh on 401
let isRefreshing = false;
let queue = [];
const flushQueue = (err, token = null) => {
  queue.forEach((p) => (err ? p.reject(err) : p.resolve(token)));
  queue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config || {};
    if (err.response?.status === 401 && !original._retry) {
      const refresh = await getRefresh();
      if (!refresh) throw err;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          queue.push({
            resolve: (token) => {
              original.headers.Authorization = `Bearer ${token}`;
              resolve(api(original));
            },
            reject,
          });
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const { data } = await api.post(DJOSER.refresh, { refresh });
        const access = data?.access;
        if (!access) throw err;
        await setTokens({ access });
        api.defaults.headers.common.Authorization = `Bearer ${access}`;
        flushQueue(null, access);
        return api(original);
      } catch (e) {
        flushQueue(e, null);
        await clearTokens();
        throw err;
      } finally {
        isRefreshing = false;
      }
    }
    throw err;
  }
);

// ---- Game endpoints ----
export async function fetchCategories() {
  const { data } = await api.get("categories/");
  return data;
}
export async function createAIMatch(level, device_id) {
  const { data } = await api.post("ai-match/", { level, device_id });
  return data;
}
export async function submitAIMatch(matchId, payload) {
  const { data } = await api.post(`ai-match/${matchId}/submit/`, payload);
  return data;
}
export async function buyExtraTime(matchId) {
  const { data } = await api.post(`ai-match/${matchId}/buy-extra-time/`);
  return data; // { extra_time_sec, coins }
}
export async function buyHint(matchId, payload) {
  const { data } = await api.post(`ai-match/${matchId}/buy-hint/`, payload);
  return data; // { category_slug, hint, coins }
}

// ---- Legacy leaderboard (best single session) ----
export async function getLegacyLeaderboard(limit = 50) {
  const { data } = await api.get(`leaderboard/?limit=${limit}`);
  return data;
}

// ---- Coins ----
export async function getCoins() {
  const { data } = await api.get("coins/balance/");
  return data; // { coins }
}
export async function getCoinHistory({ limit = 50, offset = 0 } = {}) {
  const { data } = await api.get(`coins/history/?limit=${limit}&offset=${offset}`);
  return data; // { count, next, previous, results: [ {id, delta, reason, meta, created_at} ] }
}

// ---- Best-score Scoreboard (level + rows) ----
export async function submitBestScore(payload) {
  const { data } = await api.post("score/submit/", payload);
  return data; // { level, rows, best_score, best_time_ms, updated_at }
}
export async function fetchScoreboard({ level, rows, limit = 50 }) {
  const { data } = await api.get(`score/leaderboard/?level=${level}&rows=${rows}&limit=${limit}`);
  return data;
}
export async function fetchMyScores() {
  const { data } = await api.get("score/me/");
  return data;
}

// ---- Auth (Djoser) ----
export async function login({ email, password }) {
  let lastErr = null;
  try {
    const { data } = await api.post(DJOSER.login, { email, password });
    const access = data?.access;
    const refresh = data?.refresh || null;
    if (!access) throw new Error("No access token in response.");
    await setTokens({ access, refresh });
    return { access, refresh };
  } catch (e1) {
    lastErr = e1;
    try {
      const { data } = await api.post(DJOSER.login, { username: email, password });
      const access = data?.access;
      const refresh = data?.refresh || null;
      if (!access) throw new Error("No access token in response.");
      await setTokens({ access, refresh });
      return { access, refresh };
    } catch (e2) {
      throw e2 || lastErr;
    }
  }
}

export async function register({ email, password, re_password }) {
  const payload = { email, password };
  if (re_password) payload.re_password = re_password;
  await api.post(DJOSER.register, payload);
  try {
    return await login({ email, password });
  } catch {
    return { access: null, refresh: null };
  }
}

export async function me() {
  const { data } = await api.get(DJOSER.me);
  return data;
}

export async function logout() {
  await clearTokens();
}

// Forgot password
export async function requestPasswordReset(email) {
  const { data } = await api.post(DJOSER.resetPassword, { email });
  return data;
}

// Activation helpers
export async function sendActivation(email) {
  const { data } = await api.post(DJOSER.resendActivation, { email });
  return data;
}
export async function confirmActivation({ uid, token }) {
  const { data } = await api.post(DJOSER.activation, { uid, token });
  return data;
}

// ---- Profile (backend profile/me/) ----
export async function getProfile() {
  const { data } = await api.get("profile/me/");
  return data;
}
export async function updateProfile(payload) {
  const { data } = await api.patch("profile/me/", payload);
  return data;
}

// ---- Account deletion (Djoser) ----
export async function deleteAccount(current_password) {
  const { data } = await api.delete(DJOSER.me, {
    data: { current_password },
  });
  return data || {};
}
