import { create } from "zustand";
import type { CallFilters } from "@/lib/schemas/call";

const initialFilters: CallFilters = { q: "", region: "", pkd: "", supportForm: "", eligibility: "" };

type CallFiltersState = {
  filters: CallFilters;
  page: number;
  setFilter: <K extends keyof CallFilters>(key: K, value: CallFilters[K]) => void;
  setPage: (page: number) => void;
  reset: () => void;
};

// A new filter gives a new result list, so it always starts again from the first page
export const useCallFilters = create<CallFiltersState>()((set) => ({
  filters: initialFilters,
  page: 1,
  setFilter: (key, value) =>
    set((state) => ({ filters: { ...state.filters, [key]: value }, page: 1 })),
  setPage: (page) => set({ page }),
  reset: () => set({ filters: initialFilters, page: 1 }),
}));
