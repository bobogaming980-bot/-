import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { SOCIAL_ICONS, SocialIconDefinition } from '../data/socialIcons';

interface IconPickerModalProps {
  isOpen: boolean;
  selectedIconId: string;
  selectedColor: string;
  onSelect: (icon: SocialIconDefinition) => void;
  onClose: () => void;
}

export const IconPickerModal: React.FC<IconPickerModalProps> = ({
  isOpen,
  selectedIconId,
  selectedColor,
  onSelect,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<'all' | 'brands' | 'symbols'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SOCIAL_ICONS.filter((item) => {
      if (groupFilter !== 'all' && item.group !== groupFilter) return false;
      if (!q) return true;
      return (
        item.labelAr.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q)
      );
    });
  }, [search, groupFilter]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="اختيار رمز تعبيري للرابط"
    >
      <div className="bg-white border border-[#E5E4DF] rounded-2xl max-w-xl w-full p-6 text-[#141413] max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-lg font-bold font-display">اختر الرمز المعبر عن الرابط</h3>
            <p className="text-xs text-[#575652] mt-0.5">
              أيقونات منصات التواصل الاجتماعي ورموز الأعمال والخدمات
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-10 h-10 rounded-xl border border-[#E5E4DF] flex items-center justify-center text-[#575652] hover:text-[#141413] hover:bg-[#F6F6F4] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 mb-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#575652] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث باسم المنصة أو الرمز (مثل: يوتيوب، متجر، واتساب)..."
              className="w-full pr-9 pl-3 py-2 text-sm bg-[#F8F8F6] border border-[#E5E4DF] rounded-xl focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F4F3EF] rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => setGroupFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                groupFilter === 'all' ? 'bg-white text-[#141413] shadow-xs' : 'text-[#575652]'
              }`}
            >
              الكل
            </button>
            <button
              type="button"
              onClick={() => setGroupFilter('brands')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                groupFilter === 'brands' ? 'bg-white text-[#141413] shadow-xs' : 'text-[#575652]'
              }`}
            >
              منصات التواصل
            </button>
            <button
              type="button"
              onClick={() => setGroupFilter('symbols')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                groupFilter === 'symbols' ? 'bg-white text-[#141413] shadow-xs' : 'text-[#575652]'
              }`}
            >
              رموز تعبيرية
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 overflow-y-auto pr-1 py-1">
          {filtered.map((icon) => {
            const isSelected = icon.id === selectedIconId;
            return (
              <button
                key={icon.id}
                type="button"
                onClick={() => {
                  onSelect(icon);
                  onClose();
                }}
                className={`flex items-center gap-3 p-2.5 rounded-xl border text-right transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#2563EB] bg-[#2563EB]/5'
                    : 'border-[#E6E5E0] bg-white hover:bg-[#F8F8F6]'
                }`}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0"
                  style={{
                    backgroundColor: isSelected ? selectedColor : icon.defaultColor,
                  }}
                >
                  {icon.renderSvg('w-4 h-4')}
                </div>
                <span className="text-xs font-medium text-[#141413] truncate">
                  {icon.labelAr}
                </span>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="col-span-full py-8 text-center text-sm text-[#575652]">
              لم يتم العثور على رمز مطابق لبحثك.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
