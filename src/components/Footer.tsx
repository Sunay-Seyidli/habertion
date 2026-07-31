import React from 'react';
import { Shield, Sparkles, Lock } from 'lucide-react';

interface FooterProps {
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin }) => {
  return (
    <footer className="bg-white text-slate-600 pt-12 pb-8 border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-slate-200">
          {/* Col 1: About */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white font-black text-lg">
                H
              </div>
              <span className="text-xl font-black text-slate-900 font-serif tracking-tight">
                HABER<span className="text-slate-600">TION</span>
              </span>
            </div>

            <p className="text-slate-500 text-xs md:text-sm leading-relaxed max-w-md">
              Habertion, Türkiye ve dünyadaki en güncel, en popüler gelişmeleri canlı haber taraması yaparak anlık sunan, tarafsız dijital haber platformudur.
            </p>

            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Canlı Haber Yayın Akışı
              </span>
            </div>
          </div>

          {/* Col 2: Fast Links */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 font-serif uppercase tracking-wider mb-3 border-l-2 border-slate-900 pl-2">
              Kategoriler & Yayın
            </h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li><a href="#" className="hover:text-slate-900 transition">Gündem Haberleri</a></li>
              <li><a href="#" className="hover:text-slate-900 transition">Teknoloji & Bilim</a></li>
              <li><a href="#" className="hover:text-slate-900 transition">Ekonomi & Piyasalar</a></li>
              <li><a href="#" className="hover:text-slate-900 transition">Spor & Transferler</a></li>
              <li><a href="#" className="hover:text-slate-900 transition">Dünya Basını</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>© 2026 Habertion. Tüm hakları saklıdır.</p>
          <div className="flex items-center gap-3">
            <span>Türkiye'nin Güncel Haber Platformu</span>
            {/* Subtle discreet admin trigger */}
            <button
              onClick={onOpenAdmin}
              title="Yönetim Masası"
              className="text-slate-300 hover:text-slate-600 transition cursor-pointer p-1"
            >
              <Lock className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

