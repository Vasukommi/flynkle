import { create } from "zustand";
import { getRoles, Role } from "@/lib/api/roles";

interface RolesState {
  roles: Role[];
  isLoading: boolean;
  error?: string;
  fetchRoles: () => Promise<void>;
}

export const useRolesStore = create<RolesState>((set, get) => ({
  roles: [],
  isLoading: false,
  error: undefined,

  fetchRoles: async () => {
    if (get().isLoading) return;
    set({ isLoading: true, error: undefined });
    try {
      const res = await getRoles();
      set({ roles: res.data, isLoading: false });
    } catch (e: any) {
      set({ isLoading: false, error: e?.message || "Failed to load roles" });
    }
  },
}));

