import { create } from 'zustand';

interface MenuState {
  isExpanded: boolean;
  setIsExpanded: (status: boolean) => void;
  memuWidth: number;
  setMemuWidth: (width: number) => void;
}

export const useMenuStore = create<MenuState>((set) => ({
  isExpanded: false,
  setIsExpanded: (status: boolean) => set({ isExpanded: status }),
  memuWidth: 60,
  setMemuWidth: (width: number) => set({ memuWidth: width }),
}));
