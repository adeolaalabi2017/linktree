export interface ProfileData {
  name: string;
  title: string;
  bio: string;
  avatar: string; // URL or emoji
  socialLinks: SocialLink[];
  theme: ThemeSettings;
  fonts: FontSettings;
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon: string;
  visible: boolean;
}

export interface ThemeSettings {
  primaryColor: string;
  secondaryColor: string;
  gradientFrom: string;
  gradientTo: string;
}

export interface FontSettings {
  headingFont: string;
  bodyFont: string;
}

export const defaultProfile: ProfileData = {
  name: 'Insurance Consultant',
  title: 'Expert Service Consultant | Insurance Solutions Specialist',
  bio: 'Helping businesses optimize their insurance strategies and navigate complex coverage challenges.',
  avatar: '👔',
  socialLinks: [],
  theme: {
    primaryColor: '#3b82f6', // blue-500
    secondaryColor: '#6366f1', // indigo-500
    gradientFrom: '#3b82f6',
    gradientTo: '#6366f1',
  },
  fonts: {
    headingFont: 'system',
    bodyFont: 'system',
  },
};

