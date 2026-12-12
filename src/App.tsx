import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { motion } from 'motion/react';
import { ArrowUpLeft, Check, LayoutGrid, List, LogIn, Search, Share2 } from 'lucide-react';
import { LinkStudio } from './components/LinkStudio';
import { PublicProfileView } from './components/PublicProfileView';
import { ShareModal } from './components/ShareModal';
import {
  CATEGORY_LABELS,
  detectPlatformFromUrl,
  SOCIAL_ICONS,
  SocialIconDefinition,
} from './data/socialIcons';
import { PROFILE_THEMES, SHOWCASE_AVATARS, SHOWCASE_PRESETS } from './data/showcaseProfiles';
import { auth, signInWithGoogle } from './firebase';
import { fetchProfileByUid, fetchPublicProfileByHandle } from './services/waslaService';
import { LayoutMode, Profile, SocialLink, ThemeId } from './types/wasla';

export default function App() {
  // Check if visiting a public creator profile via ?u=handle
  const requestedHandle = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('u')?.trim() || '';
  }, []);

  // Auth & Owner Profile State
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [ownerProfile, setOwnerProfile] = useState<Profile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  // Public Standalone Profile State (when ?u=handle is active)
  const [publicLoading, setPublicLoading] = useState(Boolean(requestedHandle));
  const [publicData, setPublicData] = useState<{
    profile: Profile;
    links: SocialLink[];
  } | null>(null);
  const [publicShareOpen, setPublicShareOpen] = useState(false);

  // Navigation View State (Full-page views)
  const [activeView, setActiveView] = useState<'home' | 'icons' | 'studio' | 'preview'>('home');

  // Showcase & Opening Screen Interactive State
  const [showcaseIndex, setShowcaseIndex] = useState(0);
  const [heroMode, setHeroMode] = useState<'customize' | 'detect'>('customize');
  const [heroCustomName, setHeroCustomName] = useState('');
  const [heroThemeOverride, setHeroThemeOverride] = useState<ThemeId | null>(null);
  const [heroLayoutOverride, setHeroLayoutOverride] = useState<LayoutMode | null>(null);
  const [heroHighlightedIconId, setHeroHighlightedIconId] = useState<string | null>(null);
  const [urlTesterValue, setUrlTesterValue] = useState('https://youtube.com/@channel');
  const [iconGroupFilter, setIconGroupFilter] = useState<'all' | 'brands' | 'symbols'>('all');
  const [iconSearch, setIconSearch] = useState('');
  const [selectedDemoIcon, setSelectedDemoIcon] = useState<SocialIconDefinition>(SOCIAL_ICONS[0]);
  const [preselectedForStudio, setPreselectedForStudio] =
    useState<SocialIconDefinition | null>(null);

  // Load standalone public profile if ?u= is present
  useEffect(() => {
    if (!requestedHandle) return;
    let active = true;
    setPublicLoading(true);
    fetchPublicProfileByHandle(requestedHandle)
      .then((res) => {
        if (active) {
          setPublicData(res);
          setPublicLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setPublicData(null);
          setPublicLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [requestedHandle]);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const prof = await fetchProfileByUid(currentUser.uid);
          setOwnerProfile(prof);
        } catch {
          setOwnerProfile(null);
        }
      } else {
        setOwnerProfile(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
      setActiveView('studio');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setAuthError(
        err instanceof Error && err.message.includes('popup')
          ? 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.'
          : 'تعذر تسجيل الدخول عبر جوجل، يرجى المحاولة مجدداً.'
      );
    }
  };

  const detectedTesterIcon = useMemo(
    () => detectPlatformFromUrl(urlTesterValue) || SOCIAL_ICONS[16],
    [urlTesterValue]
  );

  const filteredLibraryIcons = useMemo(() => {
    const q = iconSearch.trim().toLowerCase();
    return SOCIAL_ICONS.filter((item) => {
      if (iconGroupFilter !== 'all' && item.group !== iconGroupFilter) return false;
      if (!q) return true;
      return (
        item.labelAr.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q)
      );
    });
  }, [iconGroupFilter, iconSearch]);

  // --- STANDALONE PUBLIC PROFILE ROUTE (?u=handle) ---
  if (requestedHandle) {
    return (
      <div className="min-h-screen bg-[#F6F6F4] text-[#141413] flex flex-col justify-between p-4 sm:p-8">
        <main className="max-w-xl w-full mx-auto my-auto py-6">
          {publicLoading ? (
            <div className="bg-white border border-[#E5E4DF] rounded-2xl p-8 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#ECEAE4] animate-pulse" />
                <div className="space-y-2 flex-1">
                  <div className="h-5 w-40 bg-[#ECEAE4] rounded animate-pulse" />
                  <div className="h-3 w-24 bg-[#ECEAE4] rounded animate-pulse" />
                </div>
              </div>
              <div className="h-14 bg-[#F4F3EF] rounded-xl animate-pulse" />
              <div className="h-14 bg-[#F4F3EF] rounded-xl animate-pulse" />
              <div className="h-14 bg-[#F4F3EF] rounded-xl animate-pulse" />
            </div>
          ) : publicData ? (
            <>
              <PublicProfileView
                profile={publicData.profile}
                links={publicData.links}
                onShareClick={() => setPublicShareOpen(true)}
              />
              <ShareModal
                isOpen={publicShareOpen}
                onClose={() => setPublicShareOpen(false)}
                displayName={publicData.profile.displayName}
                handle={publicData.profile.handle}
              />
            </>
          ) : (
            <div className="bg-white border border-[#E5E4DF] rounded-2xl p-8 text-center">
              <h1 className="text-xl font-bold font-display mb-2">
                لم يتم العثور على هذه الصفحة
              </h1>
              <p className="text-sm text-[#575652] mb-6">
                قد يكون المعرّف{' '}
                <span className="font-mono" dir="ltr">
                  @{requestedHandle}
                </span>{' '}
                غير مسجل بعد أو تم تغييره.
              </p>
              <a
                href="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141413] text-white text-sm font-medium hover:bg-[#2a2a28] transition-colors whitespace-nowrap"
              >
                <span>العودة إلى منصة وصلة</span>
                <ArrowUpLeft className="w-4 h-4" />
              </a>
            </div>
          )}
        </main>

        <footer className="text-center py-4 text-xs text-[#575652]">
          <a href="/" className="hover:text-[#141413] transition-colors">
            صُنع عبر وصلة · أنشئ صفحتك الخاصة مجاناً
          </a>
        </footer>
      </div>
    );
  }

  // --- MAIN PLATFORM SHELL ---
  const activeShowcase = SHOWCASE_PRESETS[showcaseIndex];
  const heroDockIcons = SOCIAL_ICONS.slice(0, 8);

  const displayedHeroProfile: Profile = {
    ...activeShowcase.profile,
    displayName: heroCustomName.trim() || activeShowcase.profile.displayName,
    avatarPreset: heroCustomName.trim() ? 'monogram' : activeShowcase.profile.avatarPreset,
    themeId: heroThemeOverride || activeShowcase.profile.themeId,
    layoutMode: heroLayoutOverride || activeShowcase.profile.layoutMode,
  };

  const displayedHeroLinks: SocialLink[] = useMemo(() => {
    if (!heroHighlightedIconId) return activeShowcase.links;
    const matched = activeShowcase.links.find((l) => l.iconId === heroHighlightedIconId);
    if (matched) {
      return [
        { ...matched, isFeatured: true },
        ...activeShowcase.links.filter((l) => l.id !== matched.id),
      ];
    }
    const iconDef = SOCIAL_ICONS.find((i) => i.id === heroHighlightedIconId);
    if (!iconDef) return activeShowcase.links;
    const customSpotlightLink: SocialLink = {
      id: `hero-spotlight-${iconDef.id}`,
      ownerId: activeShowcase.profile.ownerId,
      title: `حسابي على ${iconDef.labelAr}`,
      subtitle: 'رابط مضاف عبر شريط الرموز التفاعلي',
      url: 'https://example.com',
      platform: iconDef.platform,
      iconId: iconDef.id,
      category: iconDef.defaultCategory,
      accentColor: iconDef.defaultColor,
      order: 0,
      isActive: true,
      isFeatured: true,
      clicks: 320,
    };
    return [customSpotlightLink, ...activeShowcase.links.slice(0, 4)];
  }, [activeShowcase, heroHighlightedIconId]);

  const navigateTo = (view: 'home' | 'icons' | 'studio' | 'preview') => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0E1015] text-[#141413] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#0E1015]/95 backdrop-blur-xs border-b border-white/10 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="text-xl font-extrabold font-display tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            وصلة
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#B5B8C2]">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'home' ? 'text-white' : 'hover:text-white'
              }`}
            >
              الرئيسية
            </button>
            <button
              type="button"
              onClick={() => navigateTo('icons')}
              className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'icons' ? 'text-white' : 'hover:text-white'
              }`}
            >
              مكتبة الرموز
            </button>
            <button
              type="button"
              onClick={() => navigateTo('studio')}
              className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'studio' ? 'text-white' : 'hover:text-white'
              }`}
            >
              لوحة الروابط
            </button>
            <button
              type="button"
              onClick={() => navigateTo('preview')}
              className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'preview' ? 'text-white' : 'hover:text-white'
              }`}
            >
              معاينة الصفحة
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => navigateTo('studio')}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-[#0E1015] bg-white rounded-xl hover:bg-[#EAEAE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                لوحة الروابط
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#2563EB] rounded-xl hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                تسجيل الدخول
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 flex flex-col">
        {/* VIEW 1: FULL-PAGE OPENING SCREEN */}
        {activeView === 'home' && (
          <section
            id="showcase"
            className="relative flex-1 min-h-[calc(100vh-4rem)] flex flex-col justify-between overflow-hidden bg-[#0E1015] text-[#F7F6F2]"
          >
            <img
              src="/src/assets/images/hero_wasla_editorial_1797111676361.jpg"
              alt="خلفية استوديو وصلة"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-l from-[#0E1015] via-[#0E1015]/86 to-[#0E1015]/60 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0E1015] via-transparent to-[#0E1015]/45 pointer-events-none"
            />

            <div className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 my-auto py-10 lg:py-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
                {/* Right Column (RTL Start): Bold Typographic Anchor + Interactive Quick-Try Bar */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-6 flex flex-col justify-between gap-8"
                >
                  <div className="space-y-5">
                    <p className="text-xs font-medium text-[#B5B8C2] tracking-wide">
                      منصة الروابط الموحدة · 28 رمزاً تعبيرياً · مشاركة بضغطة واحدة
                    </p>

                    <h1 className="text-3xl sm:text-5xl font-extrabold font-display text-white leading-[1.18] tracking-tight">
                      واجهة واحدة تجمع كل روابطك برموز تعبّر عن هويتك
                    </h1>

                    <p className="text-sm sm:text-base text-[#C8CBD4] leading-relaxed max-w-xl">
                      صمّم صفحتك الشخصية في ثوانٍ؛ اجمع حساباتك على منصات التواصل والأعمال في رابط واحد مع أيقونات واضحة ومعاينة حية قبل النشر.
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {user ? (
                        <button
                          type="button"
                          onClick={() => navigateTo('studio')}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] text-white text-sm font-medium hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>إدارة روابطي الآن</span>
                          <ArrowUpLeft className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleGoogleSignIn}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] text-white text-sm font-medium hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <LogIn className="w-4 h-4" />
                          <span>ابدأ صفحتك مجاناً</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => navigateTo('icons')}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/15 bg-white/5 text-sm font-medium text-[#F7F6F2] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>استعرض مكتبة الرموز</span>
                      </button>
                    </div>
                  </div>

                  {/* Interactive Opening Studio Bar */}
                  <div className="bg-[#151821]/90 backdrop-blur-xs border border-white/12 rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1 p-1 bg-white/6 rounded-xl">
                        <button
                          type="button"
                          onClick={() => setHeroMode('customize')}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            heroMode === 'customize'
                              ? 'bg-white text-[#0E1015]'
                              : 'text-[#B5B8C2] hover:text-white'
                          }`}
                        >
                          جرّب باسمك مباشرة
                        </button>
                        <button
                          type="button"
                          onClick={() => setHeroMode('detect')}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            heroMode === 'detect'
                              ? 'bg-white text-[#0E1015]'
                              : 'text-[#B5B8C2] hover:text-white'
                          }`}
                        >
                          اختبار كشف الرابط
                        </button>
                      </div>

                      {heroMode === 'customize' && heroCustomName.trim() && (
                        <button
                          type="button"
                          onClick={() => {
                            setHeroCustomName('');
                            setHeroThemeOverride(null);
                            setHeroLayoutOverride(null);
                            setHeroHighlightedIconId(null);
                          }}
                          className="text-xs text-[#93C5FD] hover:underline cursor-pointer"
                        >
                          استعادة النموذج
                        </button>
                      )}
                    </div>

                    {heroMode === 'customize' ? (
                      <div className="space-y-3">
                        <input
                          type="text"
                          maxLength={40}
                          value={heroCustomName}
                          onChange={(e) => setHeroCustomName(e.target.value)}
                          placeholder="اكتب اسمك أو اسم علامتك هنا وشاهد المعاينة..."
                          className="w-full px-3.5 py-2.5 text-sm bg-[#0E1015] border border-white/15 rounded-xl text-white placeholder:text-[#7B808E] focus:outline-none focus:border-[#2563EB]"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-1.5">
                            {(Object.keys(PROFILE_THEMES) as ThemeId[]).map((tId) => {
                              const t = PROFILE_THEMES[tId];
                              const selected =
                                (heroThemeOverride || activeShowcase.profile.themeId) === tId;
                              return (
                                <button
                                  key={tId}
                                  type="button"
                                  onClick={() => setHeroThemeOverride(tId)}
                                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                                    selected
                                      ? 'border-[#2563EB] bg-[#2563EB]/20 text-white'
                                      : 'border-white/10 text-[#B5B8C2] hover:text-white'
                                  }`}
                                >
                                  {t.label}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex items-center gap-1 p-1 bg-white/6 rounded-lg">
                            <button
                              type="button"
                              onClick={() => setHeroLayoutOverride('list')}
                              title="عرض قائمة"
                              aria-label="عرض قائمة"
                              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                                (heroLayoutOverride || activeShowcase.profile.layoutMode) === 'list'
                                  ? 'bg-white text-[#0E1015]'
                                  : 'text-[#B5B8C2]'
                              }`}
                            >
                              <List className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setHeroLayoutOverride('bento')}
                              title="عرض شبكة"
                              aria-label="عرض شبكة"
                              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                                (heroLayoutOverride || activeShowcase.profile.layoutMode) === 'bento'
                                  ? 'bg-white text-[#0E1015]'
                                  : 'text-[#B5B8C2]'
                              }`}
                            >
                              <LayoutGrid className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#B5B8C2]">
                          <span>الصق أي رابط لاكتشاف رمزه:</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setUrlTesterValue('https://youtube.com/@studio')}
                              className="hover:text-white cursor-pointer"
                            >
                              يوتيوب
                            </button>
                            <span aria-hidden="true">·</span>
                            <button
                              type="button"
                              onClick={() => setUrlTesterValue('https://wa.me/201000000000')}
                              className="hover:text-white cursor-pointer"
                            >
                              واتساب
                            </button>
                            <span aria-hidden="true">·</span>
                            <button
                              type="button"
                              onClick={() => setUrlTesterValue('https://github.com/username')}
                              className="hover:text-white cursor-pointer"
                            >
                              جيت هاب
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <input
                            type="text"
                            dir="ltr"
                            value={urlTesterValue}
                            onChange={(e) => setUrlTesterValue(e.target.value)}
                            placeholder="https://instagram.com/username"
                            className="flex-1 px-3.5 py-2.5 text-sm font-mono bg-[#0E1015] border border-white/15 rounded-xl text-white placeholder:text-[#7B808E] focus:outline-none focus:border-[#2563EB]"
                          />
                          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-white/15 bg-[#0E1015] shrink-0">
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                              style={{ backgroundColor: detectedTesterIcon.defaultColor }}
                            >
                              {detectedTesterIcon.renderSvg('w-4 h-4')}
                            </div>
                            <span className="text-xs font-semibold text-white whitespace-nowrap">
                              {detectedTesterIcon.labelAr}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>

                {/* Left Column (RTL End): Interactive Showcase Stage & Expressive Icon Dock */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-6 flex flex-col justify-between gap-3.5"
                >
                  {/* Showcase Switcher + Expressive Icon Dock */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1 p-1 bg-white/8 border border-white/10 rounded-xl">
                      {SHOWCASE_PRESETS.map((preset, idx) => (
                        <button
                          key={preset.profile.handle}
                          type="button"
                          onClick={() => {
                            setShowcaseIndex(idx);
                            setHeroThemeOverride(null);
                            setHeroLayoutOverride(null);
                            setHeroHighlightedIconId(null);
                          }}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            showcaseIndex === idx
                              ? 'bg-white text-[#0E1015]'
                              : 'text-[#B5B8C2] hover:text-white'
                          }`}
                        >
                          {preset.profile.displayName}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {heroDockIcons.map((icon) => {
                        const isActive = heroHighlightedIconId === icon.id;
                        return (
                          <button
                            key={icon.id}
                            type="button"
                            title={`إبراز رمز ${icon.labelAr}`}
                            aria-label={`إبراز رمز ${icon.labelAr}`}
                            onClick={() =>
                              setHeroHighlightedIconId((prev) =>
                                prev === icon.id ? null : icon.id
                              )
                            }
                            className={`w-8 h-8 rounded-lg flex items-center justify-center text-white transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer ${
                              isActive
                                ? 'ring-2 ring-white scale-105'
                                : 'opacity-85 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: icon.defaultColor }}
                          >
                            {icon.renderSvg('w-4 h-4')}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex-1 ring-1 ring-white/12 rounded-2xl">
                    <PublicProfileView
                      profile={displayedHeroProfile}
                      links={displayedHeroLinks}
                      compact
                    />
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Integrated 4-Column Bottom Bar inside Full-Page Opening Screen */}
            <div className="relative z-10 border-t border-white/10 bg-[#0E1015]/85 backdrop-blur-xs">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold font-display tabular-nums text-white">28+</span>
                  <span className="text-xs text-[#B5B8C2]">رمزاً وأيقونة لمنصات التواصل</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold font-display tabular-nums text-white">4</span>
                  <span className="text-xs text-[#B5B8C2]">تصميمات ألوان ونظام بنتو</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold font-display text-white">QR فوري</span>
                  <span className="text-xs text-[#B5B8C2]">رابط عام ومشاركة بالمسح</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold font-display text-white">حفظ سحابي</span>
                  <span className="text-xs text-[#B5B8C2]">تعديل ومزامنة من أي جهاز</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* VIEW 2: FULL-PAGE ICONS LIBRARY */}
        {activeView === 'icons' && (
          <section
            id="icons-library"
            className="flex-1 bg-[#F6F6F4] min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6"
          >
            <div className="max-w-6xl mx-auto bg-white border border-[#E5E4DF] rounded-2xl p-6 sm:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-8">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-2xl font-bold font-display text-[#141413]">
                        مكتبة الرموز التعبيرية للروابط
                      </h2>
                      <p className="text-sm text-[#575652] mt-1">
                        اختر أي رمز لمعاينة شكل بطاقة الرابط، أو أضفه مباشرة إلى صفحتك.
                      </p>
                    </div>

                    <div className="flex items-center gap-1 p-1 bg-[#F4F3EF] rounded-xl shrink-0">
                      <button
                        type="button"
                        onClick={() => setIconGroupFilter('all')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          iconGroupFilter === 'all'
                            ? 'bg-white text-[#141413] shadow-xs'
                            : 'text-[#575652]'
                        }`}
                      >
                        الكل
                      </button>
                      <button
                        type="button"
                        onClick={() => setIconGroupFilter('brands')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          iconGroupFilter === 'brands'
                            ? 'bg-white text-[#141413] shadow-xs'
                            : 'text-[#575652]'
                        }`}
                      >
                        منصات التواصل
                      </button>
                      <button
                        type="button"
                        onClick={() => setIconGroupFilter('symbols')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          iconGroupFilter === 'symbols'
                            ? 'bg-white text-[#141413] shadow-xs'
                            : 'text-[#575652]'
                        }`}
                      >
                        رموز الأعمال
                      </button>
                    </div>
                  </div>

                  <div className="relative mb-5">
                    <Search className="w-4 h-4 text-[#575652] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={iconSearch}
                      onChange={(e) => setIconSearch(e.target.value)}
                      placeholder="ابحث عن منصة أو رمز (يوتيوب، تيك توك، واتساب، متجر، بودكاست)..."
                      className="w-full pr-10 pl-4 py-2.5 text-sm bg-[#F8F8F6] border border-[#E5E4DF] rounded-xl focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {filteredLibraryIcons.map((icon) => {
                      const active = selectedDemoIcon.id === icon.id;
                      return (
                        <button
                          key={icon.id}
                          type="button"
                          onClick={() => setSelectedDemoIcon(icon)}
                          className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-right transition-colors cursor-pointer ${
                            active
                              ? 'border-[#2563EB] bg-[#2563EB]/5'
                              : 'border-[#E6E5E0] bg-[#FAF9F7] hover:bg-[#F2F1EC]'
                          }`}
                        >
                          <div
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0"
                            style={{ backgroundColor: icon.defaultColor }}
                          >
                            {icon.renderSvg('w-4 h-4')}
                          </div>
                          <span className="text-xs font-medium text-[#141413] truncate">
                            {icon.labelAr}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Icon Card Preview */}
                <div className="lg:col-span-4 bg-[#F8F8F6] border border-[#E5E4DF] rounded-2xl p-5 space-y-5">
                  <div className="relative h-32 rounded-xl overflow-hidden border border-[#E5E4DF]">
                    <img
                      src={SHOWCASE_AVATARS.cover_desk}
                      alt="استوديو الروابط"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div>
                    <div className="text-xs text-[#575652] mb-2">
                      معاينة بطاقة الرابط بهذا الرمز
                    </div>

                    <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E5E4DF] bg-white">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: selectedDemoIcon.defaultColor }}
                        >
                          {selectedDemoIcon.renderSvg('w-5 h-5')}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#141413] truncate">
                            {selectedDemoIcon.labelAr}
                          </div>
                          <div className="text-xs text-[#575652] truncate">
                            {CATEGORY_LABELS[selectedDemoIcon.defaultCategory]}
                          </div>
                        </div>
                      </div>
                      <ArrowUpLeft className="w-4 h-4 text-[#575652] shrink-0" />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPreselectedForStudio(selectedDemoIcon);
                      navigateTo('studio');
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#141413] text-white text-xs sm:text-sm font-medium hover:bg-[#2a2a28] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    استخدم رمز «{selectedDemoIcon.labelAr}» في صفحتي
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* VIEW 3: FULL-PAGE LINK STUDIO */}
        {activeView === 'studio' && (
          <section
            id="studio"
            className="flex-1 bg-[#F6F6F4] min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6"
          >
            <div className="max-w-6xl mx-auto">
              <div className="mb-6">
                <h2 className="text-2xl font-bold font-display text-[#141413]">
                  استوديو إنشاء وإدارة الروابط
                </h2>
                <p className="text-sm text-[#575652] mt-1">
                  سجّل دخولك لحفظ روابطك بشكل دائم، والحصول على رابط عام مخصص ورمز QR للمشاركة.
                </p>
              </div>

              {!authReady ? (
                <div className="bg-white border border-[#E5E4DF] rounded-2xl p-10 text-center text-sm text-[#575652]">
                  جاري التحقق من حالة الجلسة...
                </div>
              ) : user ? (
                <LinkStudio
                  user={user}
                  profile={ownerProfile}
                  onProfileSaved={(saved) => setOwnerProfile(saved)}
                  preselectedIcon={preselectedForStudio}
                  onClearPreselectedIcon={() => setPreselectedForStudio(null)}
                />
              ) : (
                <div className="bg-white border border-[#E5E4DF] rounded-2xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <h3 className="text-xl font-bold font-display text-[#141413]">
                      أنشئ صفحتك الخاصة واحفظ جميع روابطك بأمان
                    </h3>
                    <p className="text-sm text-[#575652] leading-relaxed max-w-xl">
                      بعد تسجيل الدخول بحساب جوجل، ستحصل على لوحة تحكم متكاملة لإضافة روابطك، اختيار الرموز والألوان، ترتيب الأولويات، وتوليد رمز QR خاص بصفحتك.
                    </p>

                    <ul className="space-y-2 text-sm text-[#141413]">
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#2563EB] shrink-0" />
                        <span>معرّف رابط خاص بك قابل للمشاركة في البايو</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#2563EB] shrink-0" />
                        <span>اختيار من 28 رمزاً تعبيرياً وتغيير الألوان بحرية</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#2563EB] shrink-0" />
                        <span>إخفاء أو إبراز أي رابط في أي وقت دون حذفه</span>
                      </li>
                    </ul>

                    {authError && (
                      <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
                        {authError}
                      </p>
                    )}

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-[#2563EB] text-white text-sm font-medium hover:bg-[#1D4ED8] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>المتابعة بحساب جوجل</span>
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-[#F8F8F6] border border-[#E5E4DF] rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between text-xs text-[#575652]">
                      <span>مثال لبطاقة المشاركة</span>
                      <Share2 className="w-4 h-4" />
                    </div>
                    <div className="bg-white border border-[#E5E4DF] rounded-xl p-4 space-y-2.5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#DC2626] text-white flex items-center justify-center shrink-0">
                          {SOCIAL_ICONS[0].renderSvg('w-5 h-5')}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">قناتي على يوتيوب</div>
                          <div className="text-xs text-[#575652] font-mono" dir="ltr">
                            youtube.com/@channel
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#15803D] text-white flex items-center justify-center shrink-0">
                          {SOCIAL_ICONS[5].renderSvg('w-5 h-5')}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">تواصل مباشر عبر واتساب</div>
                          <div className="text-xs text-[#575652] font-mono" dir="ltr">
                            wa.me/201000000000
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* VIEW 4: FULL-PAGE LIVE SHOWCASE PREVIEW */}
        {activeView === 'preview' && (
          <section
            id="live-preview"
            className="flex-1 bg-[#F6F6F4] min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6"
          >
            <div className="max-w-2xl mx-auto space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold font-display text-[#141413]">
                    معاينة الصفحة العامة
                  </h2>
                  <p className="text-sm text-[#575652] mt-0.5">
                    شاهد كيف تظهر صفحة الروابط للزوار عبر الجوال وسطح المكتب.
                  </p>
                </div>

                <div className="flex items-center gap-1 p-1 bg-[#E7E5DE] rounded-xl">
                  {SHOWCASE_PRESETS.map((preset, idx) => (
                    <button
                      key={preset.profile.handle}
                      type="button"
                      onClick={() => setShowcaseIndex(idx)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        showcaseIndex === idx
                          ? 'bg-white text-[#141413] shadow-xs'
                          : 'text-[#575652] hover:text-[#141413]'
                      }`}
                    >
                      {preset.profile.displayName}
                    </button>
                  ))}
                </div>
              </div>

              <PublicProfileView
                profile={displayedHeroProfile}
                links={displayedHeroLinks}
              />

              <div className="flex items-center justify-center pt-2">
                <button
                  type="button"
                  onClick={() => navigateTo('studio')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141413] text-white text-sm font-medium hover:bg-[#2a2a28] transition-colors cursor-pointer"
                >
                  <span>خصص صفحتك الخاصة الآن</span>
                  <ArrowUpLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Quiet Editorial Footer on secondary views */}
      {activeView !== 'home' && (
        <footer className="border-t border-[#E5E4DF] bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#575652]">
            <div>© {new Date().getFullYear()} وصلة — منصة تجميع روابط التواصل الاجتماعي</div>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="hover:text-[#141413] transition-colors cursor-pointer"
              >
                الرئيسية
              </button>
              <button
                type="button"
                onClick={() => navigateTo('icons')}
                className="hover:text-[#141413] transition-colors cursor-pointer"
              >
                مكتبة الرموز
              </button>
              <button
                type="button"
                onClick={() => navigateTo('studio')}
                className="hover:text-[#141413] transition-colors cursor-pointer"
              >
                لوحة الروابط
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
