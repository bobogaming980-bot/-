import React, { useMemo, useState } from 'react';
import { ArrowUpLeft, Check, Share2, User } from 'lucide-react';
import { CATEGORY_LABELS, getSocialIcon } from '../data/socialIcons';
import { PROFILE_THEMES, SHOWCASE_AVATARS } from '../data/showcaseProfiles';
import { LinkCategory, Profile, SocialLink } from '../types/wasla';

interface PublicProfileViewProps {
  profile: Profile;
  links: SocialLink[];
  onLinkClick?: (link: SocialLink) => void;
  onShareClick?: () => void;
  compact?: boolean;
  showClicks?: boolean;
}

export const PublicProfileView: React.FC<PublicProfileViewProps> = ({
  profile,
  links,
  onLinkClick,
  onShareClick,
  compact = false,
  showClicks = false,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | LinkCategory>('all');
  const [imgFailed, setImgFailed] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const theme = PROFILE_THEMES[profile.themeId] || PROFILE_THEMES.paper;

  const visibleLinks = useMemo(() => {
    const activeOnly = links.filter((l) => l.isActive);
    if (activeCategory === 'all') return activeOnly;
    return activeOnly.filter((l) => l.category === activeCategory);
  }, [links, activeCategory]);

  const availableCategories = useMemo(() => {
    const cats = new Set<LinkCategory>();
    links.filter((l) => l.isActive).forEach((l) => cats.add(l.category));
    return Array.from(cats);
  }, [links]);

  const resolvedAvatar = useMemo(() => {
    if (profile.avatarPreset === 'portrait_male') return SHOWCASE_AVATARS.portrait_male;
    if (profile.avatarPreset === 'portrait_female') return SHOWCASE_AVATARS.portrait_female;
    if (profile.avatarPreset === 'google_photo' && profile.avatarUrl) return profile.avatarUrl;
    return '';
  }, [profile.avatarPreset, profile.avatarUrl]);

  const initials = (profile.displayName || 'و').trim().charAt(0).toUpperCase();

  const handleCopyUrl = async (e: React.MouseEvent, link: SocialLink) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(link.url);
      setCopiedId(link.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className={`${theme.pageBg} ${theme.textPrimary} border ${theme.cardBorder} rounded-2xl overflow-hidden transition-colors duration-200`}
    >
      {/* Subtle Top Editorial Header */}
      <div className={compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'}>
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-4 min-w-0">
            {resolvedAvatar && !imgFailed ? (
              <img
                src={resolvedAvatar}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-black/10 shrink-0"
              />
            ) : (
              <div
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl ${theme.badgeBg} border ${theme.cardBorder} flex items-center justify-center shrink-0`}
              >
                {initials ? (
                  <span className="text-2xl font-bold font-display">{initials}</span>
                ) : (
                  <User className="w-7 h-7 opacity-60" />
                )}
              </div>
            )}

            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-bold font-display truncate">
                {profile.displayName}
              </h2>
              <div className={`flex flex-wrap items-center gap-2 text-xs ${theme.textSecondary} mt-1`}>
                <span className="font-mono" dir="ltr">
                  @{profile.handle}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{links.filter((l) => l.isActive).length} روابط نشطة</span>
              </div>
            </div>
          </div>

          {onShareClick && (
            <button
              type="button"
              onClick={onShareClick}
              aria-label="مشاركة الصفحة"
              className={`w-10 h-10 rounded-xl border ${theme.cardBorder} ${theme.cardBg} flex items-center justify-center transition-colors shrink-0 cursor-pointer`}
            >
              <Share2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {profile.bio && (
          <p className={`text-sm leading-relaxed ${theme.textSecondary} max-w-prose mb-5`}>
            {profile.bio}
          </p>
        )}

        {/* Interactive Category Tabs */}
        {availableCategories.length > 1 && (
          <div
            className={`flex items-center gap-1 p-1 rounded-xl ${theme.badgeBg} overflow-x-auto mb-5`}
            role="tablist"
            aria-label="تصنيف الروابط"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === 'all'
                  ? theme.isDark
                    ? 'bg-[#313540] text-white'
                    : 'bg-white text-[#141413] shadow-xs'
                  : `${theme.textSecondary} hover:opacity-80`
              }`}
            >
              الكل
            </button>
            {availableCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === cat
                    ? theme.isDark
                      ? 'bg-[#313540] text-white'
                      : 'bg-white text-[#141413] shadow-xs'
                    : `${theme.textSecondary} hover:opacity-80`
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        )}

        {/* Links Grid / List */}
        {visibleLinks.length === 0 ? (
          <div
            className={`border ${theme.cardBorder} rounded-xl p-8 text-center ${theme.textSecondary}`}
          >
            <p className="text-sm">لا توجد روابط منشورة في هذا التصنيف حالياً.</p>
          </div>
        ) : (
          <div
            className={
              profile.layoutMode === 'bento'
                ? 'grid grid-cols-1 sm:grid-cols-2 gap-3'
                : 'flex flex-col gap-2.5'
            }
          >
            {visibleLinks.map((link) => {
              const iconDef = getSocialIcon(link.iconId);
              const isSpanTwo = profile.layoutMode === 'bento' && link.isFeatured;

              return (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onLinkClick?.(link)}
                  className={`group flex items-center justify-between gap-3.5 p-3.5 rounded-xl border ${theme.cardBorder} ${theme.cardBg} transition-transform duration-150 hover:-translate-y-0.5 ${
                    isSpanTwo ? 'sm:col-span-2' : ''
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Expressive Icon Container */}
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white"
                      style={{ backgroundColor: link.accentColor || iconDef.defaultColor }}
                    >
                      {iconDef.renderSvg('w-5 h-5')}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm sm:text-[15px] font-semibold truncate">
                          {link.title}
                        </span>
                      </div>
                      <div className={`flex items-center gap-1.5 text-xs ${theme.textSecondary} mt-0.5 truncate`}>
                        <span className="truncate">
                          {link.subtitle || iconDef.labelAr}
                        </span>
                        {showClicks && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums shrink-0">
                              {link.clicks.toLocaleString('en-US')} نقرة
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => handleCopyUrl(e, link)}
                      title="نسخ الرابط"
                      aria-label={`نسخ رابط ${link.title}`}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity ${theme.textSecondary} hover:bg-black/5 cursor-pointer`}
                    >
                      {copiedId === link.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <span className="text-[11px] font-medium">نسخ</span>
                      )}
                    </button>
                    <ArrowUpLeft
                      className={`w-4 h-4 ${theme.textSecondary} transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5`}
                    />
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
