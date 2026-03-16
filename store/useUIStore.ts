import { create } from 'zustand';

interface UIState {
  userId: string;
  setUserId: (id: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  userId: 'user-dummy-123', 
  setUserId: (id) => set({ userId: id }),
}));