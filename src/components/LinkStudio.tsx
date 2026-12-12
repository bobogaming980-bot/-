import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  LogOut,
  Pencil,
  Plus,
  QrCode,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ACCENT_SWATCHES,
  CATEGORY_LABELS,
  detectPlatformFromUrl,
  getSocialIcon,
  SocialIconDefinition,
} from '../data/socialIcons';
import { PROFILE_THEMES, SHOWCASE_AVATARS, SHOWCASE_PRESETS } from '../data/showcaseProfiles';
import { db, handleFirestoreError, OperationType, signOutUser } from '../firebase';
import {
  buildLinksQuery,
  createLink,
  deleteLink,
  LinkInput,
  ProfileInput,
  recordOwnerPreviewClick,
  saveProfileWithHandle,
  seedStarterLinks,
  swapLinkOrders,
  updateLink,
} from '../services/waslaService';
import {
  AvatarPreset,
  LayoutMode,
  LinkCategory,
  normalizeHandle,
  Profile,
  SocialLink,
  ThemeId,
  VALIDATION_LIMITS,
} from '../types/wasla';
import { onSnapshot } from 'firebase/firestore';
import { IconPickerModal } from './IconPickerModal';
import { PublicProfileView } from './PublicProfileView';
import { ShareModal } from './ShareModal';

interface LinkStudioProps {
  user: User;
  profile: Profile | null;
  onProfileSaved: (profile: Profile) => void;
  preselectedIcon?: SocialIconDefinition | null;
  onClearPreselectedIcon?: () => void;
}

const DEFAULT_LINK_FORM: LinkInput = {
  title: '',
  subtitle: '',
  url: '',
  platform: 'website',
  iconId: 'globe',
  category: 'work',
  accentColor: '#2563EB',
  isActive: true,
  isFeatured: false,
};

export const LinkStudio: React.FC<LinkStudioProps> = ({
  user,
  profile,
  onProfileSaved,
  preselectedIcon,
  onClearPreselectedIcon,
}) => {
  const [studioTab, setStudioTab] = useState<'links' | 'profile'>(profile ? 'links' : 'profile');
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [linksLoading, setLinksLoading] = useState(true);

  // Profile form state
  const suggestedHandle = normalizeHandle(
    profile?.handle || user.email?.split('@')[0] || `user-${user.uid.slice(0, 6)}`
  );
  const [profileForm, setProfileForm] = useState<ProfileInput>({
    handle: suggestedHandle.length >= 3 ? suggestedHandle : `creator-${user.uid.slice(0, 5)}`,
    displayName: profile?.displayName || user.displayName || '',
    bio:
      profile?.bio ||
      'أجمع هنا كل حساباتي على منصات التواصل الاجتماعي وروابط أعمالي المباشرة.',
    avatarPreset:
      profile?.avatarPreset || (user.photoURL ? 'google_photo' : 'portrait_male'),
    avatarUrl: profile?.avatarUrl || user.photoURL || '',
    themeId: profile?.themeId || 'paper',
    layoutMode: profile?.layoutMode || 'list',
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Link form state
  const [editingLink, setEditingLink] = useState<SocialLink | null>(null);
  const [linkForm, setLinkForm] = useState<LinkInput>(DEFAULT_LINK_FORM);
  const [linkSaving, setLinkSaving] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [autoDetectedLabel, setAutoDetectedLabel] = useState<string | null>(null);

  // Modals & UI helpers
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copiedPublicUrl, setCopiedPublicUrl] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (profile) {
      setProfileForm({
        handle: profile.handle,
        displayName: profile.displayName,
        bio: profile.bio,
        avatarPreset: profile.avatarPreset,
        avatarUrl: profile.avatarUrl,
        themeId: profile.themeId,
        layoutMode: profile.layoutMode,
      });
    }
  }, [profile]);

  useEffect(() => {
    if (preselectedIcon) {
      setStudioTab('links');
      setEditingLink(null);
      setLinkForm((prev) => ({
        ...prev,
        platform: preselectedIcon.platform,
        iconId: preselectedIcon.id,
        category: preselectedIcon.defaultCategory,
        accentColor: preselectedIcon.defaultColor,
        title: prev.title || preselectedIcon.labelAr,
      }));
      onClearPreselectedIcon?.();
    }
  }, [preselectedIcon, onClearPreselectedIcon]);

  // Live Firestore links listener for the authenticated owner
  useEffect(() => {
    if (!user?.uid || !profile) {
      setLinks([]);
      setLinksLoading(false);
      return;
    }
    setLinksLoading(true);
    const q = buildLinksQuery(user.uid);
    const path = `profiles/${user.uid}/links`;
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: SocialLink[] = snapshot.docs
          .map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<SocialLink, 'id'>),
          }))
          .sort((a, b) => a.order - b.order);
        setLinks(items);
        setLinksLoading(false);
      },
      (error) => {
        setLinksLoading(false);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, [user.uid, profile?.ownerId]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileFeedback(null);
    setProfileSaving(true);
    try {
      const saved = await saveProfileWithHandle(user.uid, profileForm, profile);
      onProfileSaved(saved);
      setProfileFeedback({
        type: 'success',
        text: 'تم حفظ بيانات صفحتك وتحديث الرابط العام بنجاح.',
      });
      if (!profile) {
        setStudioTab('links');
      }
    } catch (err) {
      setProfileFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر حفظ الملف الشخصي.',
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleUrlChange = (value: string) => {
    const detected = detectPlatformFromUrl(value);
    if (detected && !editingLink) {
      setAutoDetectedLabel(`تم التعرف تلقائياً على رمز: ${detected.labelAr}`);
      setLinkForm((prev) => ({
        ...prev,
        url: value,
        platform: detected.platform,
        iconId: detected.id,
        category: detected.defaultCategory,
        accentColor: detected.defaultColor,
        title: prev.title.trim() ? prev.title : detected.labelAr,
      }));
    } else {
      setAutoDetectedLabel(null);
      setLinkForm((prev) => ({ ...prev, url: value }));
    }
  };

  const handleSubmitLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) {
      setLinkError('احفظ ملفك الشخصي أولاً قبل إضافة الروابط.');
      setStudioTab('profile');
      return;
    }

    setLinkError(null);
    setLinkSaving(true);
    try {
      if (editingLink) {
        await updateLink(user.uid, editingLink.id, linkForm, editingLink.order);
        setEditingLink(null);
      } else {
        const nextOrder = links.length > 0 ? Math.max(...links.map((l) => l.order)) + 1 : 0;
        await createLink(user.uid, linkForm, nextOrder);
      }
      setLinkForm(DEFAULT_LINK_FORM);
      setAutoDetectedLabel(null);
    } catch (err) {
      setLinkError(err instanceof Error ? err.message : 'تعذر حفظ الرابط.');
    } finally {
      setLinkSaving(false);
    }
  };

  const handleStartEdit = (link: SocialLink) => {
    setEditingLink(link);
    setLinkError(null);
    setAutoDetectedLabel(null);
    setLinkForm({
      title: link.title,
      subtitle: link.subtitle,
      url: link.url,
      platform: link.platform,
      iconId: link.iconId,
      category: link.category,
      accentColor: link.accentColor,
      isActive: link.isActive,
      isFeatured: link.isFeatured,
    });
  };

  const handleToggleActive = async (link: SocialLink) => {
    await updateLink(
      user.uid,
      link.id,
      {
        title: link.title,
        subtitle: link.subtitle,
        url: link.url,
        platform: link.platform,
        iconId: link.iconId,
        category: link.category,
        accentColor: link.accentColor,
        isActive: !link.isActive,
        isFeatured: link.isFeatured,
      },
      link.order
    );
  };

  const handleToggleFeatured = async (link: SocialLink) => {
    await updateLink(
      user.uid,
      link.id,
      {
        title: link.title,
        subtitle: link.subtitle,
        url: link.url,
        platform: link.platform,
        iconId: link.iconId,
        category: link.category,
        accentColor: link.accentColor,
        isActive: link.isActive,
        isFeatured: !link.isFeatured,
      },
      link.order
    );
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= links.length) return;
    await swapLinkOrders(user.uid, links[index], links[targetIndex]);
  };

  const handleSeedStarter = async () => {
    if (!profile) return;
    setSeeding(true);
    try {
      const sample = SHOWCASE_PRESETS[0].links.slice(0, 4).map((l) => ({
        title: l.title,
        subtitle: l.subtitle,
        url: l.url,
        platform: l.platform,
        iconId: l.iconId,
        category: l.category,
        accentColor: l.accentColor,
        isActive: true,
        isFeatured: l.isFeatured,
      }));
      await seedStarterLinks(user.uid, sample);
    } finally {
      setSeeding(false);
    }
  };

  const handleCopyShareLink = async () => {
    if (!profile) return;
    const url = `${window.location.origin}/?u=${encodeURIComponent(profile.handle)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedPublicUrl(true);
      setTimeout(() => setCopiedPublicUrl(false), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

  const selectedIconDef = getSocialIcon(linkForm.iconId);

  const previewProfile: Profile = {
    ownerId: user.uid,
    handle: profileForm.handle || 'creator',
    displayName: profileForm.displayName || 'اسمك المعروض',
    bio: profileForm.bio,
    avatarPreset: profileForm.avatarPreset,
    avatarUrl: profileForm.avatarUrl,
    themeId: profileForm.themeId,
    layoutMode: profileForm.layoutMode,
  };

  return (
    <div className="space-y-6">
      {/* Studio Toolbar Header */}
      <div className="bg-white border border-[#E5E4DF] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#F4F3EF] rounded-xl">
            <button
              type="button"
              onClick={() => setStudioTab('links')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studioTab === 'links'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#575652] hover:text-[#141413]'
              }`}
            >
              إدارة الروابط والرموز
            </button>
            <button
              type="button"
              onClick={() => setStudioTab('profile')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studioTab === 'profile'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#575652] hover:text-[#141413]'
              }`}
            >
              الملف الشخصي والمظهر
            </button>
          </div>

          <div className="text-xs text-[#575652] flex items-center gap-2">
            <span>الحساب: {user.displayName || user.email}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{links.length} رابط محفوظ</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {profile && (
            <>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5E4DF] text-xs font-medium text-[#141413] hover:bg-[#F6F6F4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedPublicUrl ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>تم نسخ رابطك</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ رابط الصفحة</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShareModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-medium hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>رمز QR ومشاركة</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => signOutUser()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5E4DF] text-xs font-medium text-[#575652] hover:text-[#141413] hover:bg-[#F6F6F4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {/* Onboarding Banner if profile not yet created */}
      {!profile && (
        <div className="bg-[#EEF4FF] border border-[#C7DAFC] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold font-display text-[#0F172A]">
              الخطوة الأولى: اختر معرّف صفحتك العام (@handle)
            </h3>
            <p className="text-xs sm:text-sm text-[#334155] mt-1">
              احفظ اسمك ومعرّفك الخاص الآن لتتمكن من إضافة روابط التواصل الاجتماعي ومشاركة صفحتك مع الجميع.
            </p>
          </div>
          {studioTab !== 'profile' && (
            <button
              type="button"
              onClick={() => setStudioTab('profile')}
              className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              إعداد الملف الشخصي
            </button>
          )}
        </div>
      )}

      {/* Main Split: Workspace Controls + Live Interactive Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-7 space-y-6">
          {studioTab === 'profile' ? (
            <form
              onSubmit={handleSaveProfile}
              className="bg-white border border-[#E5E4DF] rounded-2xl p-6 space-y-5"
            >
              <div>
                <h3 className="text-lg font-bold font-display">إعدادات الملف الشخصي والمظهر</h3>
                <p className="text-xs text-[#575652] mt-1">
                  خصص هويتك البصرية، رابط الصفحة الدائم، وطريقة عرض روابطك.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1.5">
                    الاسم المعروض
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.MAX_DISPLAY_NAME}
                    value={profileForm.displayName}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, displayName: e.target.value }))
                    }
                    placeholder="اكتب الاسم المعروض في صفحتك"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E5E4DF] rounded-xl focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1.5">
                    المعرّف الفريد للرابط (@handle)
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    minLength={VALIDATION_LIMITS.MIN_HANDLE}
                    maxLength={VALIDATION_LIMITS.MAX_HANDLE}
                    value={profileForm.handle}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        handle: normalizeHandle(e.target.value),
                      }))
                    }
                    placeholder="my-page"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8F8F6] border border-[#E5E4DF] rounded-xl focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#141413] mb-1.5">
                  نبذة قصيرة ({profileForm.bio.length}/{VALIDATION_LIMITS.MAX_BIO})
                </label>
                <textarea
                  rows={2}
                  maxLength={VALIDATION_LIMITS.MAX_BIO}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="عرّف زوارك بنشاطك ومحتواك في سطرين..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E5E4DF] rounded-xl focus:outline-none focus:border-[#2563EB] resize-none"
                />
              </div>

              {/* Avatar Selection */}
              <div>
                <span className="block text-xs font-medium text-[#141413] mb-2">
                  الصورة الشخصية
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(
                    [
                      { id: 'portrait_male', label: 'استوديو ١', img: SHOWCASE_AVATARS.portrait_male },
                      { id: 'portrait_female', label: 'استوديو ٢', img: SHOWCASE_AVATARS.portrait_female },
                      {
                        id: 'google_photo',
                        label: 'صورة حسابك',
                        img: user.photoURL || '',
                        disabled: !user.photoURL,
                      },
                      { id: 'monogram', label: 'الحرف الأول', img: '' },
                    ] as { id: AvatarPreset; label: string; img: string; disabled?: boolean }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() =>
                        setProfileForm((p) => ({
                          ...p,
                          avatarPreset: opt.id,
                          avatarUrl: opt.id === 'google_photo' ? user.photoURL || '' : '',
                        }))
                      }
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-right transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        profileForm.avatarPreset === opt.id
                          ? 'border-[#2563EB] bg-[#2563EB]/5'
                          : 'border-[#E5E4DF] hover:bg-[#F8F8F6]'
                      }`}
                    >
                      {opt.img ? (
                        <img
                          src={opt.img}
                          alt={opt.label}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-lg object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-[#141413] text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {(profileForm.displayName || 'و').charAt(0)}
                        </div>
                      )}
                      <span className="text-xs font-medium truncate">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Theme & Layout */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-medium text-[#141413] mb-2">
                    قالب الألوان
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(Object.keys(PROFILE_THEMES) as ThemeId[]).map((tId) => {
                      const t = PROFILE_THEMES[tId];
                      return (
                        <button
                          key={tId}
                          type="button"
                          onClick={() => setProfileForm((p) => ({ ...p, themeId: tId }))}
                          className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                            profileForm.themeId === tId
                              ? 'border-[#2563EB] bg-[#2563EB]/5 text-[#141413]'
                              : 'border-[#E5E4DF] text-[#575652] hover:bg-[#F8F8F6]'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full border border-black/15 shrink-0 ${t.pageBg}`}
                          />
                          <span className="truncate">{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#141413] mb-2">
                    نظام العرض
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'list', label: 'قائمة منظمة', icon: <List className="w-4 h-4" /> },
                        { id: 'bento', label: 'شبكة بنتو', icon: <LayoutGrid className="w-4 h-4" /> },
                      ] as { id: LayoutMode; label: string; icon: React.ReactNode }[]
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setProfileForm((p) => ({ ...p, layoutMode: mode.id }))}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                          profileForm.layoutMode === mode.id
                            ? 'border-[#2563EB] bg-[#2563EB]/5 text-[#141413]'
                            : 'border-[#E5E4DF] text-[#575652] hover:bg-[#F8F8F6]'
                        }`}
                      >
                        {mode.icon}
                        <span>{mode.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {profileFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium ${
                    profileFeedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {profileFeedback.text}
                </div>
              )}

              <div className="flex items-center justify-end pt-2">
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-6 py-2.5 rounded-xl bg-[#141413] text-white text-sm font-medium hover:bg-[#2a2a28] transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
                >
                  {profileSaving ? 'جاري الحفظ...' : profile ? 'حفظ التعديلات' : 'إنشاء صفحتي وحجز المعرّف'}
                </button>
              </div>
            </form>
          ) : (
            <>
              {/* Add / Edit Link Form */}
              <form
                onSubmit={handleSubmitLink}
                className="bg-white border border-[#E5E4DF] rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold font-display">
                      {editingLink ? 'تعديل الرابط والرمز' : 'إضافة رابط جديد برمز معبر'}
                    </h3>
                    <p className="text-xs text-[#575652] mt-0.5">
                      الصق أي رابط وسنتعرف على المنصة تلقائياً، أو اختر الرمز واللون بنفسك.
                    </p>
                  </div>
                  {editingLink && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLink(null);
                        setLinkForm(DEFAULT_LINK_FORM);
                        setLinkError(null);
                      }}
                      className="text-xs font-medium text-[#575652] hover:text-[#141413] cursor-pointer whitespace-nowrap"
                    >
                      إلغاء التعديل
                    </button>
                  )}
                </div>

                {/* URL Input + Auto-Detect Feedback */}
                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1.5">
                    الرابط (URL أو البريد أو رقم الهاتف)
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    maxLength={VALIDATION_LIMITS.MAX_URL}
                    value={linkForm.url}
                    onChange={(e) => handleUrlChange(e.target.value)}
                    placeholder="https://instagram.com/username  أو  wa.me/201000000000"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8F8F6] border border-[#E5E4DF] rounded-xl focus:outline-none focus:border-[#2563EB]"
                  />
                  {autoDetectedLabel && (
                    <p className="text-xs text-[#2563EB] mt-1.5 font-medium">
                      {autoDetectedLabel}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-1.5">
                      عنوان الرابط الظاهر
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={VALIDATION_LIMITS.MAX_TITLE}
                      value={linkForm.title}
                      onChange={(e) =>
                        setLinkForm((p) => ({ ...p, title: e.target.value }))
                      }
                      placeholder="مثال: حسابي على إنستغرام"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E5E4DF] rounded-xl focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-1.5">
                      وصف مختصر (اختياري)
                    </label>
                    <input
                      type="text"
                      maxLength={VALIDATION_LIMITS.MAX_SUBTITLE}
                      value={linkForm.subtitle}
                      onChange={(e) =>
                        setLinkForm((p) => ({ ...p, subtitle: e.target.value }))
                      }
                      placeholder="مثال: فيديوهات يومية وكواليس"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E5E4DF] rounded-xl focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </div>

                {/* Expressive Icon Selector + Color + Category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <span className="block text-xs font-medium text-[#141413] mb-1.5">
                      الرمز المعبر عن الرابط
                    </span>
                    <button
                      type="button"
                      onClick={() => setIconPickerOpen(true)}
                      className="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border border-[#E5E4DF] bg-[#F8F8F6] hover:bg-[#F1F0EC] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: linkForm.accentColor }}
                        >
                          {selectedIconDef.renderSvg('w-4 h-4')}
                        </div>
                        <span className="text-sm font-medium text-[#141413] truncate">
                          {selectedIconDef.labelAr}
                        </span>
                      </div>
                      <span className="text-xs text-[#2563EB] font-medium shrink-0">
                        تغيير الرمز
                      </span>
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-1.5">
                      التصنيف
                    </label>
                    <select
                      value={linkForm.category}
                      onChange={(e) =>
                        setLinkForm((p) => ({
                          ...p,
                          category: e.target.value as LinkCategory,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#E5E4DF] rounded-xl focus:outline-none focus:border-[#2563EB]"
                    >
                      {(Object.keys(CATEGORY_LABELS) as LinkCategory[]).map((cat) => (
                        <option key={cat} value={cat}>
                          {CATEGORY_LABELS[cat]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Color Swatches & Toggles */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium text-[#575652] ml-1">لون الرمز:</span>
                    {ACCENT_SWATCHES.map((swatch) => (
                      <button
                        key={swatch.color}
                        type="button"
                        title={swatch.label}
                        aria-label={swatch.label}
                        onClick={() =>
                          setLinkForm((p) => ({ ...p, accentColor: swatch.color }))
                        }
                        className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                          linkForm.accentColor.toLowerCase() === swatch.color.toLowerCase()
                            ? 'ring-2 ring-offset-2 ring-[#141413] scale-110'
                            : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: swatch.color }}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#141413] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={linkForm.isFeatured}
                        onChange={(e) =>
                          setLinkForm((p) => ({ ...p, isFeatured: e.target.checked }))
                        }
                        className="rounded border-[#E5E4DF] text-[#2563EB]"
                      />
                      <span>إبراز في شبكة بنتو</span>
                    </label>
                  </div>
                </div>

                {linkError && (
                  <div className="p-3 rounded-xl text-xs font-medium bg-rose-50 text-rose-800 border border-rose-200">
                    {linkError}
                  </div>
                )}

                <div className="flex items-center justify-end pt-1">
                  <button
                    type="submit"
                    disabled={linkSaving || !profile}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141413] text-white text-sm font-medium hover:bg-[#2a2a28] transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>
                      {linkSaving
                        ? 'جاري الحفظ...'
                        : editingLink
                        ? 'حفظ التعديلات'
                        : 'إضافة الرابط'}
                    </span>
                  </button>
                </div>
              </form>

              {/* Saved Links Manager List */}
              <div className="bg-white border border-[#E5E4DF] rounded-2xl p-6">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <h3 className="text-base font-bold font-display">
                    روابطك المحفوظة ({links.length})
                  </h3>
                  {profile && links.length === 0 && !linksLoading && (
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={handleSeedStarter}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E4DF] text-xs font-medium text-[#2563EB] hover:bg-[#EEF4FF] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{seeding ? 'جاري الإضافة...' : 'إضافة 4 روابط نموذجية'}</span>
                    </button>
                  )}
                </div>

                {linksLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-16 rounded-xl bg-[#F4F3EF] animate-pulse"
                      />
                    ))}
                  </div>
                ) : links.length === 0 ? (
                  <div className="border border-dashed border-[#DFDDD6] rounded-xl p-8 text-center text-[#575652]">
                    <p className="text-sm mb-2">لا توجد روابط مضافة في صفحتك بعد.</p>
                    <p className="text-xs">
                      استخدم النموذج بالأعلى لإضافة أول رابط، أو أضف روابط نموذجية للبدء سريعاً.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#EFECE6]">
                    {links.map((link, index) => {
                      const iconDef = getSocialIcon(link.iconId);
                      return (
                        <div
                          key={link.id}
                          className={`py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            !link.isActive ? 'opacity-55' : ''
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                              style={{ backgroundColor: link.accentColor }}
                            >
                              {iconDef.renderSvg('w-4 h-4')}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-[#141413] truncate">
                                  {link.title}
                                </span>
                                {!link.isActive && (
                                  <span className="text-[11px] text-[#575652]">(مخفي)</span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-[#575652] truncate">
                                <span className="truncate">{CATEGORY_LABELS[link.category]}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums shrink-0">
                                  {link.clicks} نقرة
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleMove(index, -1)}
                              disabled={index === 0}
                              title="تحريك للأعلى"
                              aria-label="تحريك للأعلى"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#575652] hover:bg-[#F4F3EF] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMove(index, 1)}
                              disabled={index === links.length - 1}
                              title="تحريك للأسفل"
                              aria-label="تحريك للأسفل"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#575652] hover:bg-[#F4F3EF] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleFeatured(link)}
                              title={link.isFeatured ? 'إلغاء التمييز' : 'تمييز الرابط'}
                              aria-label="تمييز الرابط"
                              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                                link.isFeatured
                                  ? 'text-[#2563EB] bg-[#EEF4FF]'
                                  : 'text-[#575652] hover:bg-[#F4F3EF]'
                              }`}
                            >
                              <Sparkles className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleActive(link)}
                              title={link.isActive ? 'إخفاء الرابط' : 'إظهار الرابط'}
                              aria-label={link.isActive ? 'إخفاء الرابط' : 'إظهار الرابط'}
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#575652] hover:bg-[#F4F3EF] cursor-pointer"
                            >
                              {link.isActive ? (
                                <Eye className="w-4 h-4" />
                              ) : (
                                <EyeOff className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStartEdit(link)}
                              title="تعديل"
                              aria-label="تعديل الرابط"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#575652] hover:bg-[#F4F3EF] cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteLink(user.uid, link.id)}
                              title="حذف"
                              aria-label="حذف الرابط"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Sticky Live Preview Column */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-3" id="live-preview">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold text-[#575652]">
              المعاينة المباشرة لصفحتك العامة
            </span>
            {profile && (
              <a
                href={`/?u=${encodeURIComponent(profile.handle)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-[#2563EB] hover:underline font-mono"
                dir="ltr"
              >
                /?u={profile.handle}
              </a>
            )}
          </div>

          <PublicProfileView
            profile={previewProfile}
            links={links}
            compact
            showClicks
            onLinkClick={(link) => {
              if (profile) {
                recordOwnerPreviewClick(user.uid, link.id);
              }
            }}
            onShareClick={profile ? () => setShareModalOpen(true) : undefined}
          />
        </div>
      </div>

      <IconPickerModal
        isOpen={iconPickerOpen}
        selectedIconId={linkForm.iconId}
        selectedColor={linkForm.accentColor}
        onClose={() => setIconPickerOpen(false)}
        onSelect={(icon) => {
          setLinkForm((prev) => ({
            ...prev,
            iconId: icon.id,
            platform: icon.platform,
            category: icon.defaultCategory,
            accentColor: icon.defaultColor,
          }));
        }}
      />

      {profile && (
        <ShareModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          displayName={profile.displayName}
          handle={profile.handle}
        />
      )}
    </div>
  );
};
