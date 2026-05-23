import { create } from "zustand";

type AppState = {
  isSidebarOpen: boolean;
  activeOrganizationId: string | null;
  setSidebarOpen: (isOpen: boolean) => void;
  setActiveOrganizationId: (organizationId: string | null) => void;
};

export const useAppStore = create<AppState>((set) => ({
  isSidebarOpen: true,
  activeOrganizationId: null,
  setSidebarOpen: (isSidebarOpen) => set({ isSidebarOpen }),
  setActiveOrganizationId: (activeOrganizationId) =>
    set({ activeOrganizationId }),
}));
