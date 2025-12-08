
export enum ProjectCategory {
  VIDEOCLIPS = 'Videoclips',
  PHOTOGRAPHY = 'Fotografía',
  VIDEO = 'Video',
  DRONE = 'Drone',
  WIP = 'WIP' // Work In Progress
}

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  imageUrl: string;
  videoUrl?: string; // Optional video URL
  galleryUrls?: string[]; // Optional array of image URLs for sliders
  description: string;
  client?: string;
  year?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  imageUrl: string;
  bio: string;
}

export interface ShopItem {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
  type: 'Preset' | 'LUT' | 'Merch';
  description?: string;
  videoUrl?: string; // Preview video for LUTs/Presets
  galleryUrls?: string[]; // Slider for Merch
}

export interface User {
  id: string;
  name: string;
  email: string;
}

// --- NEW SOCIAL FORM TYPES ---

export type QuestionType = 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'radio';

export interface FormQuestion {
  id: string;
  label: string;
  type: QuestionType;
  placeholder?: string;
  options?: string[]; // For select or radio
  required: boolean;
}

export interface SocialFormConfig {
  sellingPoints: {
    title: string;
    description: string;
    iconName: 'Camera' | 'Lightbulb' | 'Wand2' | 'Globe'; 
  }[];
  questions: FormQuestion[];
}

export interface SocialFormResponse {
  id: string;
  date: string;
  answers: Record<string, string>; // key is question label, value is answer
}

export interface SiteConfig {
  home: {
    heroTitle1: string;
    heroTitle2: string;
    subtext: string;
    videoUrl: string;
    // SEO Fields
    seoTitle: string;
    seoDescription: string;
    seoKeywords: string;
  };
  about: {
    missionTitle: string;
    missionText: string;
    visionText: string;
  };
  shop: {
    enabled: boolean;
  };
  contact: {
    email: string;
    phone: string;
    address: string;
  };
  socialForm: SocialFormConfig;
}
