export type AvatarPreset = 'portrait_male' | 'portrait_female' | 'monogram' | 'google_photo';
export type ThemeId = 'paper' | 'midnight' | 'sand' | 'cobalt';
export type LayoutMode = 'list' | 'bento';
export type LinkCategory = 'social' | 'media' | 'work' | 'contact';

export interface Profile {
  ownerId: string;
  handle: string;
  displayName: string;
  bio: string;
  avatarPreset: AvatarPreset;
  avatarUrl: string;
  themeId: ThemeId;
  layoutMode: LayoutMode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SocialLink {
  id: string;
  ownerId: string;
  title: string;
  subtitle: string;
  url: string;
  platform: string;
  iconId: string;
  category: LinkCategory;
  accentColor: string;
  order: number;
  isActive: boolean;
  isFeatured: boolean;
  clicks: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const VALIDATION_LIMITS = {
  MIN_HANDLE: 3,
  MAX_HANDLE: 32,
  MAX_DISPLAY_NAME: 60,
  MAX_BIO: 180,
  MAX_TITLE: 80,
  MAX_SUBTITLE: 100,
  MAX_URL: 500,
  MAX_LINKS: 50,
  HANDLE_REGEX: /^[a-z0-9_-]{3,32}$/,
  URL_REGEX: /^(https?:\/\/|mailto:|tel:).+$/,
  COLOR_REGEX: /^#[0-9a-fA-F]{6}$/,
  ID_REGEX: /^[a-zA-Z0-9_-]{1,128}$/,
} as const;

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) {
    return trimmed;
  }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return `mailto:${trimmed}`;
  }
  if (/^\+?[0-9\s-]{7,}$/.test(trimmed)) {
    return `tel:${trimmed.replace(/\s+/g, '')}`;
  }
  return `https://${trimmed}`;
}

export function normalizeHandle(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, VALIDATION_LIMITS.MAX_HANDLE);
}
