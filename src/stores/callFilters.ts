import { create } from "zustand";

type CallFiltersState = {
  q: string;
  region: string | null;
  setQ: (q: string) => void;
  setRegion: (region: string | null) => void;
  reset: () => void;
};

export const useCallFilters = create<CallFiltersState>()((set) => ({
  q: "",
  region: null,
  setQ: (q) => set({ q }),
  setRegion: (region) => set({ region }),
  reset: () => set({ q: "", region: null }),
}));