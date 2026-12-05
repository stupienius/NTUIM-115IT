// 所有 API 都走相對路徑 /api，所以前端跟後端是「同一個網址」。
// 開發時由 Vite proxy 轉發，上線時由 nginx 轉發到 127.0.0.1:3000。
const BASE = "/api/posts";

async function request(path = "", options = {}) {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error ?? `HTTP ${res.status}`);
  return data;
}

export const getPosts = () => request();
export const getPost = (id) => request(`/${id}`);
export const createPost = (title, content) =>
  request("", { method: "POST", body: JSON.stringify({ title, content }) });
export const updatePost = (id, title, content) =>
  request(`/${id}`, { method: "PUT", body: JSON.stringify({ title, content }) });
export const likePost = (id) => request(`/${id}/like`, { method: "POST" });
export const deletePost = (id) => request(`/${id}`, { method: "DELETE" });
