import { create } from "zustand";
import type { CallFilters } from "@/lib/schemas/call";

const initialFilters: CallFilters = { q: "", region: "", pkd: "", supportForm: "", eligibility: "" };

type CallFiltersState = {
  filters: CallFilters;
  setFilter: <K extends keyof CallFilters>(key: K, value: CallFilters[K]) => void;
  reset: () => void;
};

export const useCallFilters = create<CallFiltersState>()((set) => ({
  filters: initialFilters,
  setFilter: (key, value) =>
    set((state) => ({ filters: { ...state.filters, [key]: value } })),
  reset: () => set({ filters: initialFilters }),
}));