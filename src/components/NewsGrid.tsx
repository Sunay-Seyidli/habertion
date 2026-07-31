import React, { useState } from 'react';
import { NewsItem, CategoryType } from '../types';
import { NewsCard } from './NewsCard';
import { TrendingSidebar } from './TrendingSidebar';
import { Newspaper, ArrowDownUp, RefreshCw, SearchX, Radio } from 'lucide-react';

interface NewsGridProps {
  newsItems: NewsItem[];
  selectedCategory: CategoryType;
  searchQuery: string;
  userInterests?: CategoryType[];
  onSelectArticle: (article: NewsItem) => void;
  onLikeArticle: (id: string, e: React.MouseEvent) => void;
  onResetFilters: () => void;
}

export const NewsGrid: React.FC<NewsGridProps> = ({
  newsItems,
  selectedCategory,
  searchQuery,
  userInterests = [],
  onSelectArticle,
  onLikeArticle,
  onResetFilters,
}) => {
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');
  const [displayCount, setDisplayCount] = useState(12);

  let filtered = [...newsItems];

  if (selectedCategory && selectedCategory !== 'Tümü') {
    if (selectedCategory === 'Son Dakika') {
      filtered = filtered.filter((item) => item.isBreaking);
    } else {
      filtered = filtered.filter((item) => item.category === selectedCategory);
    }
  }

  if (searchQuery.trim().length > 0) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  // Sort
  if (sortBy === 'popular') {
    filtered.sort((a, b) => (b.views || 0) - (a.views || 0));
  } else {
    filtered.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  const visibleNews = filtered.slice(0, displayCount);

  return (
    <section className="py-8 bg-slate-50 min-h-[500px]">
      <div className="max-w-7xl mx-auto px-4">
        {/* Controls Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-3 border-b border-slate-200">
          <div>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 font-serif flex items-center gap-2">
              <Newspaper className="w-6 h-6 text-slate-900" />
              <span>{selectedCategory === 'Tümü' ? 'En Son Haberler Akışı' : `${selectedCategory} Haberleri`}</span>
              <span className="text-xs bg-red-100 text-red-700 font-bold px-2.5 py-0.5 rounded-full font-sans border border-red-200 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>
                {filtered.length} Haber
              </span>
            </h2>
            {searchQuery && (
              <p className="text-xs text-slate-500 mt-1">
                "<strong className="text-slate-800">{searchQuery}</strong>" arama terimine ait sonuçlar
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <ArrowDownUp className="w-3.5 h-3.5" /> Sırala:
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-white text-xs font-medium">
              <button
                onClick={() => setSortBy('latest')}
                className={`px-3 py-1.5 rounded-md transition cursor-pointer ${
                  sortBy === 'latest'
                    ? 'bg-slate-900 text-white font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                En Yeni (Akış)
              </button>
              <button
                onClick={() => setSortBy('popular')}
                className={`px-3 py-1.5 rounded-md transition cursor-pointer ${
                  sortBy === 'popular'
                    ? 'bg-slate-900 text-white font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                En Çok Okunan
              </button>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filtered.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center max-w-md mx-auto my-8 shadow-2xs">
            <div className="w-16 h-16 bg-slate-100 text-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <SearchX className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2 font-serif">
              Aramanıza Uygun Haber Bulunamadı
            </h3>
            <p className="text-slate-500 text-xs md:text-sm mb-6">
              Farklı bir anahtar kelime veya kategori seçerek tekrar arama yapabilirsiniz.
            </p>
            <button
              onClick={onResetFilters}
              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-2xs cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Tüm Filtreleri Temizle
            </button>
          </div>
        )}

        {/* Main Content Grid + Trending Sidebar Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Feed Column */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-8">
            {visibleNews.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {visibleNews.map((news) => (
                  <NewsCard
                    key={news.id}
                    news={news}
                    onSelect={onSelectArticle}
                    onLike={onLikeArticle}
                  />
                ))}
              </div>
            )}

            {/* Load More Button */}
            {displayCount < filtered.length && (
              <div className="text-center pt-4">
                <button
                  onClick={() => setDisplayCount((prev) => prev + 12)}
                  className="bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-100 text-slate-800 font-bold text-xs md:text-sm px-6 py-3 rounded-xl shadow-xs transition cursor-pointer"
                >
                  Daha Fazla Haber Yükle ({filtered.length - displayCount} Kalan)
                </button>
              </div>
            )}
          </div>

          {/* Right Sidebar: En Çok Okunanlar & Recommendations */}
          <div className="lg:col-span-4 xl:col-span-3">
            <TrendingSidebar
              newsItems={newsItems}
              userInterests={userInterests}
              onSelectArticle={onSelectArticle}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
