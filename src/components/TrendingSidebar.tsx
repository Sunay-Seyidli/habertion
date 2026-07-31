import React from 'react';
import { NewsItem, CategoryType } from '../types';
import { TrendingUp, Eye, Flame, Sparkles, ExternalLink, Radio } from 'lucide-react';

interface TrendingSidebarProps {
  newsItems: NewsItem[];
  userInterests: CategoryType[];
  onSelectArticle: (article: NewsItem) => void;
}

export const TrendingSidebar: React.FC<TrendingSidebarProps> = ({
  newsItems,
  userInterests,
  onSelectArticle,
}) => {
  // 1. Sort by views for top 10 read articles
  const topReadNews = [...newsItems]
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 10);

  // 2. Personalized news based on user cookie preferences
  const personalizedNews = userInterests.length > 0
    ? newsItems
        .filter((item) => userInterests.includes(item.category))
        .slice(0, 4)
    : [];

  const RSS_SOURCES = [
    { name: 'NTV', type: 'Canlı Akış' },
    { name: 'TRT Haber', type: 'Son Dakika' },
    { name: 'WebTekno', type: 'Teknoloji' },
    { name: 'ShiftDelete', type: 'Teknoloji' },
    { name: 'DonanımHaber', type: 'Güncel' },
    { name: 'Ensonhaber', type: 'Gündem' },
    { name: 'CNN Türk', type: 'Canlı' },
    { name: 'Hürriyet', type: 'Gündem' },
  ];

  return (
    <aside className="w-full space-y-6">
      {/* 🎯 Sizin İçin Özel Akış (Cookie Recommendations) */}
      {personalizedNews.length > 0 && (
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-4 shadow-md border border-slate-700">
          <div className="flex items-center justify-between border-b border-slate-700/80 pb-3 mb-3">
            <h3 className="font-serif font-bold text-sm text-amber-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              Sizin İçin Seçilen Akış
            </h3>
            <span className="text-[10px] bg-amber-500/20 text-amber-300 font-semibold px-2 py-0.5 rounded-full border border-amber-500/30">
              Çerez Tercihiniz
            </span>
          </div>

          <div className="space-y-3">
            {personalizedNews.map((item) => (
              <div
                key={`pref-${item.id}`}
                onClick={() => onSelectArticle(item)}
                className="group flex gap-3 items-center p-2 rounded-xl hover:bg-slate-800/80 cursor-pointer transition border border-transparent hover:border-slate-700"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-14 h-14 rounded-lg object-cover shrink-0 group-hover:scale-105 transition"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block mb-0.5">
                    {item.category}
                  </span>
                  <h4 className="text-xs font-semibold text-slate-100 line-clamp-2 leading-snug group-hover:text-amber-300 transition">
                    {item.title}
                  </h4>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 🔥 EN ÇOK OKUNANLAR (TOP 10 TRENDING) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <h3 className="font-serif font-black text-slate-900 text-base flex items-center gap-2">
            <Flame className="w-5 h-5 text-red-600 animate-bounce" />
            En Çok Okunanlar
          </h3>
          <span className="text-[11px] text-slate-500 font-medium">Top 10</span>
        </div>

        <div className="space-y-3.5">
          {topReadNews.map((item, index) => {
            const rank = index + 1;
            let rankBadgeClass = 'bg-slate-100 text-slate-700 border-slate-200';
            if (rank === 1) rankBadgeClass = 'bg-red-600 text-white font-black shadow-xs border-red-700';
            if (rank === 2) rankBadgeClass = 'bg-slate-900 text-white font-bold border-slate-800';
            if (rank === 3) rankBadgeClass = 'bg-amber-600 text-white font-bold border-amber-700';

            return (
              <div
                key={`trending-${item.id}`}
                onClick={() => onSelectArticle(item)}
                className="group flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50 transition cursor-pointer border border-transparent hover:border-slate-200"
              >
                {/* Number Badge */}
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-serif shrink-0 mt-0.5 border ${rankBadgeClass}`}
                >
                  {rank}
                </div>

                {/* Thumbnail */}
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 group-hover:scale-105 transition shadow-2xs"
                  loading="lazy"
                />

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1 text-[10px] text-slate-400 mb-1">
                    <span className="font-bold text-slate-600 truncate">{item.source}</span>
                    <span className="flex items-center gap-1 shrink-0 font-medium text-slate-500">
                      <Eye className="w-3 h-3 text-slate-400" />
                      {item.views || 0}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 group-hover:text-red-600 line-clamp-2 leading-snug transition font-serif">
                    {item.title}
                  </h4>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 📡 CANLI KAYNAK RADARI */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-sm border border-slate-800">
        <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            Canlı Haber Kaynakları
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
        </div>
        <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">
          Habertion robotları aşağıdaki resmi kaynaklardan anlık ve benzersiz haber akışını doğrulamaktadır:
        </p>
        <div className="grid grid-cols-2 gap-2">
          {RSS_SOURCES.map((src) => (
            <div
              key={src.name}
              className="bg-slate-800/70 border border-slate-700/60 rounded-lg p-2 flex items-center justify-between text-[11px]"
            >
              <span className="font-semibold text-slate-200">{src.name}</span>
              <span className="text-[9px] text-emerald-400 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                {src.type}
              </span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};
