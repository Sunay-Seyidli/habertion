import React, { useState, useEffect } from 'react';
import { Cookie, ShieldCheck, Check, Settings, X, Sparkles } from 'lucide-react';
import { CategoryType } from '../types';

interface CookieConsentModalProps {
  onSavePreferences: (categories: CategoryType[]) => void;
  savedInterests: CategoryType[];
}

const ALL_INTERESTS: Exclude<CategoryType, 'Tümü'>[] = [
  'Gündem',
  'Teknoloji',
  'Ekonomi',
  'Son Dakika',
  'Spor',
  'Dünya',
  'Magazin',
  'Yaşam',
];

export const CookieConsentModal: React.FC<CookieConsentModalProps> = ({
  onSavePreferences,
  savedInterests,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState<CategoryType[]>(
    savedInterests.length > 0 ? savedInterests : ['Gündem', 'Teknoloji', 'Ekonomi']
  );

  useEffect(() => {
    const consent = localStorage.getItem('habertion_cookie_consent');
    if (!consent) {
      // Show consent banner after brief delay
      const timer = setTimeout(() => setIsOpen(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = () => {
    localStorage.setItem('habertion_cookie_consent', 'accepted_all');
    localStorage.setItem('habertion_user_interests', JSON.stringify(ALL_INTERESTS));
    onSavePreferences(ALL_INTERESTS);
    setIsOpen(false);
  };

  const handleSaveCustom = () => {
    localStorage.setItem('habertion_cookie_consent', 'custom');
    localStorage.setItem(
      'habertion_user_interests',
      JSON.stringify(selectedInterests)
    );
    onSavePreferences(selectedInterests);
    setIsOpen(false);
  };

  const handleRejectAll = () => {
    localStorage.setItem('habertion_cookie_consent', 'essential_only');
    localStorage.setItem('habertion_user_interests', JSON.stringify([]));
    onSavePreferences([]);
    setIsOpen(false);
  };

  const toggleInterest = (category: CategoryType) => {
    setSelectedInterests((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 left-4 z-40 bg-slate-900/90 hover:bg-slate-900 text-white text-xs font-semibold px-3 py-2 rounded-full shadow-lg border border-slate-700/50 backdrop-blur-md flex items-center gap-1.5 transition cursor-pointer"
        title="Çerez Tercihleri"
      >
        <Cookie className="w-3.5 h-3.5 text-amber-400" />
        <span className="hidden sm:inline">Çerez Tercihleri</span>
      </button>
    );
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 p-4 md:p-6 bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 text-white shadow-2xl transition-all duration-300">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Text Section */}
        <div className="flex items-start gap-4 max-w-2xl">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
            <Cookie className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-bold text-base md:text-lg font-serif">
                Çerezler ve Kişiselleştirilmiş Haber Akışı
              </h3>
              <span className="text-[10px] bg-red-500/20 text-red-300 border border-red-500/30 px-2 py-0.5 rounded-full font-sans flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> KVKK & GDPR Uyumlu
              </span>
            </div>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              Habertion size en doğru ve ilgilendiğiniz kategorilerde kişiselleştirilmiş haberler sunabilmek için çerezleri kullanır. İlgi alanlarınıza göre haber akışınızı kişiselleştirebilirsiniz.
            </p>
          </div>
        </div>

        {/* Category Selector (Shown if customize is open) */}
        {isCustomizeOpen && (
          <div className="w-full lg:w-auto bg-slate-800/80 border border-slate-700 rounded-xl p-4 my-2">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" /> İlgilendiğiniz Haber Konularını Seçin:
              </span>
              <button
                onClick={() => setIsCustomizeOpen(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                Kapat ✕
              </button>
            </div>
            <div className="flex flex-wrap gap-2 max-w-xl">
              {ALL_INTERESTS.map((cat) => {
                const isSelected = selectedInterests.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleInterest(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer border ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                        : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0 justify-end">
          <button
            onClick={() => setIsCustomizeOpen(!isCustomizeOpen)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            Özelleştir
          </button>
          
          <button
            onClick={handleRejectAll}
            className="px-3.5 py-2.5 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800 text-xs font-semibold transition cursor-pointer"
          >
            Reddet
          </button>

          {isCustomizeOpen ? (
            <button
              onClick={handleSaveCustom}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              Seçimlerimi Kaydet
            </button>
          ) : (
            <button
              onClick={handleAcceptAll}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer"
            >
              Tümünü Kabul Et & Başla
            </button>
          )}

          <button
            onClick={() => setIsOpen(false)}
            className="p-2 text-slate-500 hover:text-white rounded-lg"
            title="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
