import React from 'react';
import { Eye, Heart, Clock, Sparkles, ChevronRight, Zap } from 'lucide-react';
import { NewsItem } from '../types';
import { formatTimeAgo } from '../lib/timeUtils';

interface HeroFeaturedProps {
  newsItems: NewsItem[];
  onSelectArticle: (article: NewsItem) => void;
}

export const HeroFeatured: React.FC<HeroFeaturedProps> = ({
  newsItems,
  onSelectArticle,
}) => {
  if (!newsItems || newsItems.length === 0) return null;

  const mainArticle = newsItems[0];
  const secondaryArticles = newsItems.slice(1, 4);

  return (
    <section className="bg-white py-6 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Title */}
        <div className="flex items-center justify-between mb-4 pb-2 border-b-2 border-slate-900">
          <h2 className="text-xl md:text-2xl font-black text-slate-900 font-serif flex items-center gap-2">
            <span className="w-2.5 h-6 bg-slate-900 rounded-xs inline-block"></span>
            MANŞET HABERLER
          </h2>
          <span className="text-xs text-slate-500 font-medium hidden sm:inline-block">
            En güncel öne çıkan gelişmeler
          </span>
        </div>

        {/* Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Hero Card (Left Column - 8 Cols) */}
          <div className="lg:col-span-8 group bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs hover:shadow-md transition">
            {/* News Image on Top */}
            <div
              className="relative aspect-16/9 md:aspect-21/9 bg-slate-100 overflow-hidden cursor-pointer"
              onClick={() => onSelectArticle(mainArticle)}
            >
              <img
                src={mainArticle.imageUrl}
                alt={mainArticle.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition"></div>

              {/* Badges on Top */}
              <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                <span className="bg-slate-900 text-white font-semibold text-xs px-3 py-1 rounded-md shadow-2xs">
                  {mainArticle.category}
                </span>
                {mainArticle.isBreaking && (
                  <span className="bg-amber-500 text-slate-950 font-bold text-xs px-2.5 py-1 rounded-md shadow-2xs flex items-center gap-1">
                    <Zap className="w-3 h-3 fill-slate-950" />
                    SON DAKİKA
                  </span>
                )}
              </div>

              {/* Source & Time Overlay on Image Bottom */}
              <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center text-xs text-slate-200">
                <span className="font-semibold bg-slate-900/80 px-2.5 py-1 rounded-sm border border-slate-700/50">
                  Kaynak: {mainArticle.source}
                </span>
                <span className="flex items-center gap-1 bg-slate-900/80 px-2.5 py-1 rounded-sm border border-slate-700/50">
                  <Clock className="w-3.5 h-3.5 text-slate-300" />
                  {formatTimeAgo(mainArticle.createdAt)}
                </span>
              </div>
            </div>

            {/* Headline Title & Summary below visual */}
            <div className="p-5 md:p-6 bg-white">
              <h3
                onClick={() => onSelectArticle(mainArticle)}
                className="text-xl md:text-3xl font-black text-slate-900 font-serif leading-snug hover:text-slate-700 transition cursor-pointer mb-3"
              >
                {mainArticle.title}
              </h3>

              <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-4 line-clamp-3">
                {mainArticle.summary}
              </p>

              <div className="flex flex-wrap items-center justify-between pt-4 border-t border-slate-100 text-xs text-slate-500">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1 text-slate-600">
                    <Eye className="w-4 h-4 text-slate-400" />
                    {mainArticle.views || 0} okunma
                  </span>
                  <span className="flex items-center gap-1 text-slate-600">
                    <Heart className="w-4 h-4 text-slate-400" />
                    {mainArticle.likes || 0} beğeni
                  </span>
                </div>

                <button
                  onClick={() => onSelectArticle(mainArticle)}
                  className="flex items-center gap-1 text-slate-900 font-bold hover:text-slate-700 cursor-pointer"
                >
                  <span>Detayları Oku</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Secondary Hero Sidebar (Right Column - 4 Cols) */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            {secondaryArticles.map((article) => (
              <div
                key={article.id}
                onClick={() => onSelectArticle(article)}
                className="group bg-white border border-slate-200 rounded-xl p-3 flex gap-3 hover:border-slate-300 hover:shadow-2xs transition cursor-pointer"
              >
                {/* Image */}
                <div className="w-28 h-24 sm:w-32 sm:h-28 rounded-lg overflow-hidden shrink-0 bg-slate-100 relative">
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <span className="absolute top-1.5 left-1.5 bg-slate-900 text-white font-semibold text-[10px] px-1.5 py-0.5 rounded-sm">
                    {article.category}
                  </span>
                </div>

                {/* Info */}
                <div className="flex flex-col justify-between flex-1 min-w-0">
                  <div>
                    <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1 mb-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {formatTimeAgo(article.createdAt)}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 line-clamp-2 group-hover:text-slate-700 transition font-serif leading-snug">
                      {article.title}
                    </h4>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100 mt-2">
                    <span>{article.source}</span>
                    <span className="flex items-center gap-1 text-slate-500 font-medium">
                      <Eye className="w-3 h-3" />
                      {article.views}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
