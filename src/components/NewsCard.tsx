import React from 'react';
import { Clock, Eye, Heart, Sparkles, Share2, Flame } from 'lucide-react';
import { NewsItem } from '../types';
import { formatTimeAgo } from '../lib/timeUtils';

interface NewsCardProps {
  news: NewsItem;
  onSelect: (news: NewsItem) => void;
  onLike?: (id: string, e: React.MouseEvent) => void;
}

export const NewsCard: React.FC<NewsCardProps> = ({ news, onSelect, onLike }) => {
  return (
    <article
      onClick={() => onSelect(news)}
      className="group bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs hover:shadow-md hover:border-slate-300 transition duration-200 flex flex-col cursor-pointer"
    >
      {/* Visual Image on Top */}
      <div className="relative aspect-16/10 bg-slate-100 overflow-hidden">
        <img
          src={news.imageUrl}
          alt={news.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          <span className="bg-slate-900 text-white font-semibold text-[11px] px-2.5 py-0.5 rounded-md shadow-2xs">
            {news.category}
          </span>
          {news.isBreaking && (
            <span className="bg-amber-500 text-slate-950 font-bold text-[10px] px-2 py-0.5 rounded-md flex items-center gap-1 shadow-2xs">
              <Flame className="w-3 h-3 fill-slate-950" />
              SON DAKİKA
            </span>
          )}
        </div>

        {/* Time Ago Tag on Image Bottom */}
        <div className="absolute bottom-2 left-2.5 bg-slate-900/80 backdrop-blur-xs text-slate-200 text-[11px] px-2 py-0.5 rounded-md flex items-center gap-1 font-medium">
          <Clock className="w-3 h-3 text-slate-300" />
          {formatTimeAgo(news.createdAt)}
        </div>
      </div>

      {/* Title & Summary below image */}
      <div className="p-4 md:p-5 flex-1 flex flex-col justify-between bg-white">
        <div>
          <h3 className="text-base md:text-lg font-bold text-slate-900 font-serif line-clamp-2 group-hover:text-slate-700 transition leading-snug mb-2">
            {news.title}
          </h3>

          <p className="text-slate-600 text-xs md:text-sm line-clamp-3 leading-relaxed mb-4">
            {news.summary}
          </p>
        </div>

        {/* Footer Meta */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="font-medium text-slate-600 truncate max-w-[120px]">
            {news.source}
          </span>

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-slate-500">
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              {news.views || 0}
            </span>

            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onLike) onLike(news.id, e);
              }}
              className="flex items-center gap-1 text-slate-500 hover:text-slate-900 transition cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 text-slate-400 hover:text-red-500" />
              {news.likes || 0}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
