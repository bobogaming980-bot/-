import React, { useState } from 'react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  displayName: string;
  handle: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  displayName,
  handle,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const shareUrl = `${window.location.origin}/?u=${encodeURIComponent(handle)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="مشاركة رابط الصفحة"
    >
      <div className="bg-white border border-[#E5E4DF] rounded-2xl max-w-md w-full p-6 text-[#141413]">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="text-lg font-bold font-display">مشاركة صفحة الروابط</h3>
            <p className="text-xs text-[#575652] mt-0.5">
              {displayName} · <span className="font-mono" dir="ltr">@{handle}</span>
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

        <div className="bg-[#F8F8F6] border border-[#E6E5E0] rounded-xl p-6 flex flex-col items-center mb-5">
          <div className="bg-white p-3.5 rounded-xl border border-[#E6E5E0] mb-3">
            <QRCodeSVG value={shareUrl} size={160} bgColor="#FFFFFF" fgColor="#141413" level="M" />
          </div>
          <p className="text-xs text-[#575652] text-center">
            امسح رمز الاستجابة السريعة (QR) لفتح الصفحة مباشرة من الجوال
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 bg-[#F6F6F4] border border-[#E5E4DF] rounded-xl p-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              dir="ltr"
              className="flex-1 bg-transparent text-xs font-mono text-[#141413] px-2 focus:outline-none truncate"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#141413] text-white text-xs font-medium hover:bg-[#2a2a28] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>نسخ الرابط</span>
                </>
              )}
            </button>
          </div>

          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E5E4DF] text-sm font-medium text-[#141413] hover:bg-[#F6F6F4] transition-colors whitespace-nowrap"
          >
            <span>فتح الصفحة العامة في تبويب جديد</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
};
