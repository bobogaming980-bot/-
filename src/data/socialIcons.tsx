import React from 'react';
import {
  BookOpen,
  Briefcase,
  Calendar,
  Camera,
  Code2,
  Globe,
  Heart,
  Link2,
  Mail,
  MapPin,
  Mic,
  Phone,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { LinkCategory } from '../types/wasla';

export interface SocialIconDefinition {
  id: string;
  labelAr: string;
  platform: string;
  group: 'brands' | 'symbols';
  defaultCategory: LinkCategory;
  defaultColor: string;
  keywords: string[];
  renderSvg: (className?: string) => React.ReactNode;
}

export const SOCIAL_ICONS: SocialIconDefinition[] = [
  {
    id: 'youtube',
    labelAr: 'يوتيوب',
    platform: 'youtube',
    group: 'brands',
    defaultCategory: 'media',
    defaultColor: '#DC2626',
    keywords: ['youtube.com', 'youtu.be'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.52 3.55 12 3.55 12 3.55s-7.52 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.86.51 9.38.51 9.38.51s7.52 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
      </svg>
    ),
  },
  {
    id: 'instagram',
    labelAr: 'إنستغرام',
    platform: 'instagram',
    group: 'brands',
    defaultCategory: 'social',
    defaultColor: '#DB2777',
    keywords: ['instagram.com', 'instagr.am'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    id: 'tiktok',
    labelAr: 'تيك توك',
    platform: 'tiktok',
    group: 'brands',
    defaultCategory: 'media',
    defaultColor: '#141413',
    keywords: ['tiktok.com'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.71a8.2 8.2 0 0 0 4.79 1.53V6.79a4.85 4.85 0 0 1-1.03-.1Z" />
      </svg>
    ),
  },
  {
    id: 'x',
    labelAr: 'إكس (تويتر)',
    platform: 'x',
    group: 'brands',
    defaultCategory: 'social',
    defaultColor: '#141413',
    keywords: ['x.com', 'twitter.com'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    id: 'facebook',
    labelAr: 'فيسبوك',
    platform: 'facebook',
    group: 'brands',
    defaultCategory: 'social',
    defaultColor: '#1D4ED8',
    keywords: ['facebook.com', 'fb.com', 'fb.me'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.13 8.44 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.24.19 2.24.19v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.89h-2.33v6.99C18.34 21.13 22 16.99 22 12Z" />
      </svg>
    ),
  },
  {
    id: 'whatsapp',
    labelAr: 'واتساب',
    platform: 'whatsapp',
    group: 'brands',
    defaultCategory: 'contact',
    defaultColor: '#15803D',
    keywords: ['wa.me', 'whatsapp.com', 'api.whatsapp.com'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12.04 2a9.92 9.92 0 0 0-8.46 15.11L2.2 22l5.02-1.32A9.93 9.93 0 1 0 12.04 2Zm5.8 14.07c-.24.68-1.41 1.3-1.95 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.27-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.52.26.62.88 2.15.96 2.31.08.16.13.35.03.55-.1.2-.15.33-.3.51-.15.18-.32.4-.45.54-.15.15-.31.32-.13.62.18.3.8 1.32 1.72 2.14 1.18 1.05 2.18 1.38 2.48 1.53.3.15.48.13.66-.08.18-.2.76-.88.96-1.19.2-.3.41-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.22.58.35.08.13.08.74-.16 1.42Z" />
      </svg>
    ),
  },
  {
    id: 'telegram',
    labelAr: 'تيليجرام',
    platform: 'telegram',
    group: 'brands',
    defaultCategory: 'contact',
    defaultColor: '#0284C7',
    keywords: ['t.me', 'telegram.me', 'telegram.org'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0Zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635Z" />
      </svg>
    ),
  },
  {
    id: 'snapchat',
    labelAr: 'سناب شات',
    platform: 'snapchat',
    group: 'brands',
    defaultCategory: 'social',
    defaultColor: '#CA8A04',
    keywords: ['snapchat.com'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12.2 2c2.8 0 5.1 2.1 5.2 4.9 0 .8-.1 1.9-.2 2.7.5-.2 1.1-.3 1.5-.1.6.2.8.8.4 1.3-.3.4-.8.6-1.3.8-.3.1-.5.2-.6.4.1.9.8 2 2.4 2.7.6.3.9.8.7 1.3-.2.5-.8.7-1.6.9-.6.1-.8.4-.9.8-.1.4-.5.6-1 .5-.5-.1-1-.2-1.6-.2-.9 0-1.6.5-2.3 1-.7.5-1.3.9-2.1.9s-1.4-.4-2.1-.9c-.7-.5-1.4-1-2.3-1-.6 0-1.1.1-1.6.2-.5.1-.9-.1-1-.5-.1-.4-.3-.7-.9-.8-.8-.2-1.4-.4-1.6-.9-.2-.5.1-1 .7-1.3 1.6-.7 2.3-1.8 2.4-2.7-.1-.2-.3-.3-.6-.4-.5-.2-1-.4-1.3-.8-.4-.5-.2-1.1.4-1.3.4-.2 1-.1 1.5.1-.1-.8-.2-1.9-.2-2.7C6.9 4.1 9.2 2 12 2h.2Z" />
      </svg>
    ),
  },
  {
    id: 'threads',
    labelAr: 'ثريدز',
    platform: 'threads',
    group: 'brands',
    defaultCategory: 'social',
    defaultColor: '#141413',
    keywords: ['threads.net'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12.19 2C6.88 2 3 5.79 3 12s3.88 10 9.19 10c4.09 0 7.12-2.06 8.32-5.41l-2.1-.77c-.92 2.45-3.13 3.98-6.22 3.98-4.01 0-6.89-3.04-6.89-7.8s2.88-7.8 6.89-7.8c3.68 0 6.24 2.29 6.66 5.66-.78-.45-1.72-.71-2.77-.71-1.97 0-3.57 1.13-3.9 2.75-.34-1.08-1.29-1.85-2.61-1.85-1.66 0-2.97 1.35-2.97 3.22 0 1.87 1.31 3.23 2.97 3.23 1.24 0 2.27-.69 2.66-1.76.26 1.07 1.2 1.76 2.52 1.76 2.31 0 3.99-1.76 3.99-4.54C20.76 5.47 17.07 2 12.19 2Zm-2.62 12.42c-.78 0-1.35-.62-1.35-1.46s.57-1.45 1.35-1.45 1.36.61 1.36 1.45-.58 1.46-1.36 1.46Z" />
      </svg>
    ),
  },
  {
    id: 'linkedin',
    labelAr: 'لينكدإن',
    platform: 'linkedin',
    group: 'brands',
    defaultCategory: 'work',
    defaultColor: '#0A66C2',
    keywords: ['linkedin.com'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
      </svg>
    ),
  },
  {
    id: 'github',
    labelAr: 'جيت هاب',
    platform: 'github',
    group: 'brands',
    defaultCategory: 'work',
    defaultColor: '#18181B',
    keywords: ['github.com'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
      </svg>
    ),
  },
  {
    id: 'behance',
    labelAr: 'بيهانس',
    platform: 'behance',
    group: 'brands',
    defaultCategory: 'work',
    defaultColor: '#1D4ED8',
    keywords: ['behance.net'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M9.7 11.4c1-.5 1.5-1.3 1.5-2.4 0-2.1-1.6-3.1-4.1-3.1H2v12.2h5.3c2.6 0 4.4-1.2 4.4-3.6 0-1.5-.7-2.6-2-3.1ZM4.6 8h2.2c1.1 0 1.8.4 1.8 1.3s-.7 1.3-1.8 1.3H4.6V8Zm2.4 8H4.6v-3.1h2.5c1.2 0 1.9.5 1.9 1.6 0 1-.7 1.5-2 1.5Zm12.4-8.3h-4.7v1.4h4.7V7.7Zm-2.3 2c-2.7 0-4.6 2-4.6 4.7 0 2.8 1.8 4.6 4.6 4.6 2.1 0 3.7-1.1 4.2-2.9h-2.3c-.3.6-.9 1-1.8 1-1.2 0-2-.7-2.1-1.9h6.5c.1-.3.1-.7.1-1 0-2.6-1.8-4.5-4.6-4.5Zm-2 3.7c.2-1.1.9-1.7 2-1.7 1.1 0 1.8.6 2 1.7h-4Z" />
      </svg>
    ),
  },
  {
    id: 'discord',
    labelAr: 'ديسكورد',
    platform: 'discord',
    group: 'brands',
    defaultCategory: 'social',
    defaultColor: '#4F46E5',
    keywords: ['discord.gg', 'discord.com'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.45.87-.61 1.26a18.27 18.27 0 0 0-5.49 0 12.64 12.64 0 0 0-.62-1.26.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.89 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-2a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1-.01-.12c.13-.09.25-.19.37-.29a.08.08 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.08.08 0 0 1 .08.01c.12.1.24.2.37.29a.08.08 0 0 1-.01.12c-.6.35-1.22.65-1.87.9a.08.08 0 0 0-.04.11c.36.7.77 1.37 1.23 2a.08.08 0 0 0 .08.03 19.83 19.83 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z" />
      </svg>
    ),
  },
  {
    id: 'spotify',
    labelAr: 'سبوتيفاي',
    platform: 'spotify',
    group: 'brands',
    defaultCategory: 'media',
    defaultColor: '#16A34A',
    keywords: ['spotify.com', 'open.spotify'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.59 14.42a.62.62 0 0 1-.86.21c-2.35-1.44-5.31-1.76-8.8-.96a.62.62 0 0 1-.28-1.22c3.82-.87 7.1-.5 9.73 1.11.29.18.39.57.21.86Zm1.22-2.72a.78.78 0 0 1-1.07.26c-2.69-1.65-6.79-2.13-9.97-1.16a.78.78 0 1 1-.46-1.49c3.64-1.1 8.16-.57 11.25 1.33.36.22.48.7.25 1.06Zm.1-2.83C14.69 8.95 9.37 8.78 6.3 9.71a.94.94 0 1 1-.54-1.8c3.53-1.07 9.4-.86 13.11 1.34a.94.94 0 0 1-.96 1.62Z" />
      </svg>
    ),
  },
  {
    id: 'twitch',
    labelAr: 'تويتش',
    platform: 'twitch',
    group: 'brands',
    defaultCategory: 'media',
    defaultColor: '#7C3AED',
    keywords: ['twitch.tv'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M4.265 3 3 6.236v13.223h4.502V21l2.531.001L12 19.459h3.488L21 13.947V3H4.265Zm15.048 10.109-2.813 2.813h-4.502L9.468 18.45v-2.528H5.813V4.688h13.5v8.421Zm-3.656-5.203h1.688v4.922h-1.688V7.906Zm-4.5 0h1.687v4.922h-1.687V7.906Z" />
      </svg>
    ),
  },
  {
    id: 'pinterest',
    labelAr: 'بنترست',
    platform: 'pinterest',
    group: 'brands',
    defaultCategory: 'media',
    defaultColor: '#E11D48',
    keywords: ['pinterest.com', 'pin.it'],
    renderSvg: (className = 'w-5 h-5') => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-3.65 19.31c-.05-.83-.01-1.82.21-2.72.23-.96 1.52-6.44 1.52-6.44s-.38-.77-.38-1.91c0-1.79 1.04-3.13 2.33-3.13 1.1 0 1.63.82 1.63 1.81 0 1.1-.7 2.75-1.07 4.28-.3 1.28.64 2.32 1.91 2.32 2.29 0 3.83-2.94 3.83-6.42 0-2.65-1.79-4.63-5.04-4.63-3.68 0-5.97 2.74-5.97 5.81 0 1.06.31 1.81.8 2.39.22.26.25.37.17.67-.06.22-.19.77-.25.98-.08.31-.33.42-.61.3-1.69-.69-2.48-2.54-2.48-4.62 0-3.44 2.9-7.57 8.66-7.57 4.62 0 7.66 3.35 7.66 6.95 0 4.76-2.64 8.31-6.54 8.31-1.31 0-2.54-.71-2.96-1.51l-.83 3.31c-.25.95-.74 1.9-1.18 2.64A10 10 0 1 0 12 2Z" />
      </svg>
    ),
  },
  // --- Expressive Functional Symbols ---
  {
    id: 'globe',
    labelAr: 'الموقع الرسمي',
    platform: 'website',
    group: 'symbols',
    defaultCategory: 'work',
    defaultColor: '#2563EB',
    keywords: [],
    renderSvg: (className = 'w-5 h-5') => <Globe className={className} />,
  },
  {
    id: 'mail',
    labelAr: 'بريد إلكتروني',
    platform: 'email',
    group: 'symbols',
    defaultCategory: 'contact',
    defaultColor: '#0F766E',
    keywords: ['mailto:'],
    renderSvg: (className = 'w-5 h-5') => <Mail className={className} />,
  },
  {
    id: 'phone',
    labelAr: 'اتصال مباشر',
    platform: 'phone',
    group: 'symbols',
    defaultCategory: 'contact',
    defaultColor: '#15803D',
    keywords: ['tel:'],
    renderSvg: (className = 'w-5 h-5') => <Phone className={className} />,
  },
  {
    id: 'shopping-bag',
    labelAr: 'متجر ومنتجات',
    platform: 'store',
    group: 'symbols',
    defaultCategory: 'work',
    defaultColor: '#D97706',
    keywords: ['shopify.com', 'salla.sa', 'zid.store', 'etsy.com'],
    renderSvg: (className = 'w-5 h-5') => <ShoppingBag className={className} />,
  },
  {
    id: 'briefcase',
    labelAr: 'أعمال وخدمات',
    platform: 'work',
    group: 'symbols',
    defaultCategory: 'work',
    defaultColor: '#334155',
    keywords: ['notion.site', 'read.cv', 'fiverr.com', 'upwork.com'],
    renderSvg: (className = 'w-5 h-5') => <Briefcase className={className} />,
  },
  {
    id: 'camera',
    labelAr: 'تصوير ومعرض',
    platform: 'gallery',
    group: 'symbols',
    defaultCategory: 'media',
    defaultColor: '#9333EA',
    keywords: ['unsplash.com', 'flickr.com', 'vsco.co'],
    renderSvg: (className = 'w-5 h-5') => <Camera className={className} />,
  },
  {
    id: 'mic',
    labelAr: 'بودكاست وصوت',
    platform: 'podcast',
    group: 'symbols',
    defaultCategory: 'media',
    defaultColor: '#DC2626',
    keywords: ['podcasts.apple.com', 'soundcloud.com', 'anchor.fm'],
    renderSvg: (className = 'w-5 h-5') => <Mic className={className} />,
  },
  {
    id: 'code',
    labelAr: 'برمجة وتطبيقات',
    platform: 'code',
    group: 'symbols',
    defaultCategory: 'work',
    defaultColor: '#0284C7',
    keywords: ['gitlab.com', 'codepen.io', 'vercel.app'],
    renderSvg: (className = 'w-5 h-5') => <Code2 className={className} />,
  },
  {
    id: 'calendar',
    labelAr: 'حجز موعد',
    platform: 'booking',
    group: 'symbols',
    defaultCategory: 'contact',
    defaultColor: '#2563EB',
    keywords: ['calendly.com', 'cal.com'],
    renderSvg: (className = 'w-5 h-5') => <Calendar className={className} />,
  },
  {
    id: 'map-pin',
    labelAr: 'العنوان والموقع',
    platform: 'location',
    group: 'symbols',
    defaultCategory: 'contact',
    defaultColor: '#DC2626',
    keywords: ['maps.google.com', 'goo.gl/maps', 'maps.app.goo.gl'],
    renderSvg: (className = 'w-5 h-5') => <MapPin className={className} />,
  },
  {
    id: 'book-open',
    labelAr: 'مقالات وكتب',
    platform: 'articles',
    group: 'symbols',
    defaultCategory: 'media',
    defaultColor: '#B45309',
    keywords: ['medium.com', 'substack.com'],
    renderSvg: (className = 'w-5 h-5') => <BookOpen className={className} />,
  },
  {
    id: 'heart',
    labelAr: 'دعم ورعاية',
    platform: 'support',
    group: 'symbols',
    defaultCategory: 'contact',
    defaultColor: '#E11D48',
    keywords: ['patreon.com', 'buymeacoffee.com', 'ko-fi.com'],
    renderSvg: (className = 'w-5 h-5') => <Heart className={className} />,
  },
  {
    id: 'sparkles',
    labelAr: 'رابط مميز',
    platform: 'featured',
    group: 'symbols',
    defaultCategory: 'work',
    defaultColor: '#2563EB',
    keywords: [],
    renderSvg: (className = 'w-5 h-5') => <Sparkles className={className} />,
  },
];

export const ACCENT_SWATCHES = [
  { color: '#2563EB', label: 'أزرق كوبالت' },
  { color: '#DC2626', label: 'أحمر ياقوتي' },
  { color: '#DB2777', label: 'وردي' },
  { color: '#15803D', label: 'أخضر زمردي' },
  { color: '#0284C7', label: 'سماوي' },
  { color: '#D97706', label: 'كهرماني' },
  { color: '#7C3AED', label: 'بنفسجي' },
  { color: '#141413', label: 'فحمي' },
];

export const CATEGORY_LABELS: Record<LinkCategory, string> = {
  social: 'تواصل اجتماعي',
  media: 'محتوى وفيديو',
  work: 'أعمال ومشاريع',
  contact: 'تواصل مباشر',
};

export function getSocialIcon(iconId: string): SocialIconDefinition {
  return (
    SOCIAL_ICONS.find((item) => item.id === iconId) || {
      id: 'globe',
      labelAr: 'رابط خارجي',
      platform: 'website',
      group: 'symbols',
      defaultCategory: 'work',
      defaultColor: '#2563EB',
      keywords: [],
      renderSvg: (className = 'w-5 h-5') => <Link2 className={className} />,
    }
  );
}

export function detectPlatformFromUrl(rawUrl: string): SocialIconDefinition | null {
  const lower = rawUrl.trim().toLowerCase();
  if (!lower) return null;

  if (lower.startsWith('mailto:') || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lower)) {
    return getSocialIcon('mail');
  }
  if (lower.startsWith('tel:') || /^\+?[0-9\s-]{7,}$/.test(lower)) {
    return getSocialIcon('phone');
  }

  for (const icon of SOCIAL_ICONS) {
    if (icon.keywords.some((kw) => lower.includes(kw))) {
      return icon;
    }
  }
  return null;
}
