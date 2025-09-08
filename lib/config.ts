// Normalize API base URL and strip trailing slash to avoid `//path` issues
const rawBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
export const API_BASE_URL = rawBase.replace(/\/+$/, "");

