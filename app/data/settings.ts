import { ProfileData, defaultProfile } from './profile';
import { Link } from './links';

export interface AppSettings {
  profile: ProfileData;
  password: string | null;
  isPasswordProtected: boolean;
}

const SETTINGS_KEY = 'linktree_settings';
const LINKS_KEY = 'linktree_links';

export const settingsManager = {
  getSettings(): AppSettings {
    if (typeof window === 'undefined') {
      return {
        profile: defaultProfile,
        password: null,
        isPasswordProtected: false,
      };
    }

    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }

    return {
      profile: defaultProfile,
      password: null,
      isPasswordProtected: false,
    };
  },

  saveSettings(settings: AppSettings) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  },

  getLinks(): Link[] {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem(LINKS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load links:', error);
    }
    return [];
  },

  saveLinks(links: Link[]) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(LINKS_KEY, JSON.stringify(links));
    } catch (error) {
      console.error('Failed to save links:', error);
    }
  },
};

