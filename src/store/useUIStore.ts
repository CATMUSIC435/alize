import { create } from 'zustand';

type UIState = {
  headerTheme: 'light' | 'dark';
  scrollIndicatorTheme: 'light' | 'dark';
  activeSection: string;
  isMenuOpen: boolean;
  isIntroComplete: boolean;
  heroMode: 'day' | 'night';
  activeHotspotId: string | null;
  setHeaderTheme: (theme: 'light' | 'dark') => void;
  setScrollIndicatorTheme: (theme: 'light' | 'dark') => void;
  setActiveSection: (section: string) => void;
  setIsMenuOpen: (isOpen: boolean) => void;
  setIsIntroComplete: (isComplete: boolean) => void;
  setHeroMode: (mode: 'day' | 'night') => void;
  setActiveHotspotId: (id: string | null) => void;
};

export const useUIStore = create<UIState>((set) => ({
  headerTheme: 'light',
  scrollIndicatorTheme: 'light',
  activeSection: 'hero',
  isMenuOpen: false,
  isIntroComplete: false,
  heroMode: 'day',
  activeHotspotId: null,
  setHeaderTheme: (theme) => {
    set({ headerTheme: theme });
  },
  setScrollIndicatorTheme: (theme) => {
    set({ scrollIndicatorTheme: theme });
  },
  setActiveSection: (section) => {
    set({ activeSection: section });
  },
  setIsMenuOpen: (isOpen) => {
    set({ isMenuOpen: isOpen });
  },
  setIsIntroComplete: (isComplete) => {
    set({ isIntroComplete: isComplete });
  },
  setHeroMode: (mode) => {
    set({ heroMode: mode });
  },
  setActiveHotspotId: (id) => {
    set({ activeHotspotId: id });
  },
}));
