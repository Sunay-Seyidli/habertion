import React, { useState, useEffect } from 'react';
import { Flame, ChevronRight, Zap } from 'lucide-react';
import { NewsItem } from '../types';

interface BreakingTickerProps {
  breakingNews: NewsItem[];
  onSelectArticle: (article: NewsItem) => void;
}

export const BreakingTicker: React.FC<BreakingTickerProps> = ({
  breakingNews,
  onSelectArticle,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (breakingNews.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % breakingNews.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [breakingNews.length]);

  if (!breakingNews || breakingNews.length === 0) return null;

  const currentItem = breakingNews[currentIndex] || breakingNews[0];

  return (
    <div className="bg-slate-900 text-white shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-3 text-xs md:text-sm">
        <div className="flex items-center gap-3 overflow-hidden flex-1">
          <span className="flex items-center gap-1 bg-amber-500 text-slate-950 text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm shrink-0">
            <Flame className="w-3.5 h-3.5 fill-slate-950 animate-pulse" />
            SON DAKİKA
          </span>

          <button
            onClick={() => onSelectArticle(currentItem)}
            className="truncate text-left font-medium hover:underline cursor-pointer flex items-center gap-2"
          >
            <span className="text-slate-400 font-semibold shrink-0">[{currentItem.category}]</span>
            <span className="truncate text-slate-100">{currentItem.title}</span>
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-slate-400 shrink-0 text-xs">
          <span>{currentIndex + 1} / {breakingNews.length}</span>
          <button
            onClick={() => onSelectArticle(currentItem)}
            className="flex items-center gap-0.5 bg-slate-800 hover:bg-slate-700 text-white px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition border border-slate-700"
          >
            <span>Oku</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
