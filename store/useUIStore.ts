import { create } from "zustand";

type UIState = {
  isShowingAddModal: boolean;
  selectedPeriod: "weekly" | "monthly";
  isOffline: boolean;
  setIsShowingAddModal: (value: boolean) => void;
  setSelectedPeriod: (period: "weekly" | "monthly") => void;
  setIsOffline: (value: boolean) => void;
};

export const useUIStore = create<UIState>((set) => ({
  isShowingAddModal: false,
  selectedPeriod: "weekly",
  isOffline: false,
  setIsShowingAddModal: (value: boolean) => set({ isShowingAddModal: value }),
  setSelectedPeriod: (period: "weekly" | "monthly") =>
    set({ selectedPeriod: period }),
  setIsOffline: (value: boolean) => set({ isOffline: value }),
}));
