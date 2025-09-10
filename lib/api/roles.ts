import { z } from "zod";
import { API_BASE_URL } from "@/lib/config";

// Schemas
export const roleSchema = z.object({
  id: z.number(),
  key: z.string(),
  name: z.string(),
});

const rolesResponseSchema = z.object({
  status: z.literal("ok"),
  data: z.array(roleSchema),
});

export type Role = z.infer<typeof roleSchema>;
export type RolesResponse = z.infer<typeof rolesResponseSchema>;

async function parseJsonSafe<T = any>(response: Response): Promise<T | undefined> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

function buildError(response: Response, payload?: any): Error {
  const msg = payload?.error?.message || payload?.message || `Request failed (${response.status})`;
  return new Error(msg);
}

export async function getRoles(): Promise<RolesResponse> {
  const response = await fetch(`${API_BASE_URL}/roles/`, {
    method: "GET",
    credentials: "include",
  });
  const result = await parseJsonSafe(response);
  if (!response.ok || !result) {
    throw buildError(response, result);
  }
  return rolesResponseSchema.parse(result);
}

