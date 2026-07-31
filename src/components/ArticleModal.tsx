import React, { useState } from 'react';
import {
  X,
  Clock,
  Eye,
  Heart,
  Share2,
  ExternalLink,
  Check,
  MessageCircle,
  Twitter,
  Sparkles,
  Flame,
  Bookmark,
  Trash2
} from 'lucide-react';
import { NewsItem } from '../types';
import { formatFullDate, formatTimeAgo } from '../lib/timeUtils';

interface ArticleModalProps {
  article: NewsItem | null;
  onClose: () => void;
  onLike: (id: string) => void;
  onDeleteArticle?: (id: string) => void;
  allNews: NewsItem[];
  onSelectArticle: (article: NewsItem) => void;
}

export const ArticleModal: React.FC<ArticleModalProps> = ({
  article,
  onClose,
  onLike,
  onDeleteArticle,
  allNews,
  onSelectArticle,
}) => {
  const [copied, setCopied] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const isAdminLoggedIn = Boolean(localStorage.getItem('admin_token'));

  if (!article) return null;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(`${article.title}\n${window.location.href}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handleShareTwitter = () => {
    const text = encodeURIComponent(article.title);
    const url = encodeURIComponent(window.location.href);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
  };

  const relatedArticles = allNews
    .filter((n) => n.id !== article.id && (n.category === article.category || n.tags.some(t => article.tags.includes(t))))
    .slice(0, 3);

  const paragraphs = article.content ? article.content.split('\n\n') : [];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-xs flex justify-center p-2 sm:p-4 md:p-6 animate-fadeIn">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden my-auto border border-slate-200">
        {/* Sticky Header Control Bar */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-slate-900 text-white font-semibold text-xs px-2.5 py-1 rounded-md">
              {article.category}
            </span>
            {article.isBreaking && (
              <span className="bg-amber-500 text-slate-950 font-bold text-xs px-2 py-1 rounded-md flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 fill-slate-950" />
                SON DAKİKA
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isAdminLoggedIn && onDeleteArticle && (
              <button
                onClick={() => {
                  if (article && onDeleteArticle) {
                    onDeleteArticle(article.id);
                  }
                }}
                className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition cursor-pointer flex items-center gap-1 font-semibold text-xs"
                title="Admin: Haberi Sil"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">Sil</span>
              </button>
            )}

            <button
              onClick={() => setIsBookmarked(!isBookmarked)}
              className={`p-2 rounded-lg border transition cursor-pointer ${
                isBookmarked
                  ? 'bg-amber-50 border-amber-300 text-amber-600'
                  : 'border-slate-200 hover:bg-slate-100 text-slate-600'
              }`}
              title="Haberi Kaydet"
            >
              <Bookmark className="w-4 h-4 fill-current" />
            </button>

            <button
              onClick={onClose}
              id="close-article-modal-btn"
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer font-bold"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-6 md:p-8 max-h-[80vh] overflow-y-auto">
          {/* Article Title */}
          <h1 className="text-2xl md:text-4xl font-black text-slate-900 font-serif leading-tight mb-4">
            {article.title}
          </h1>

          {/* Spot Summary */}
          <p className="text-lg md:text-xl font-medium text-slate-800 leading-relaxed mb-6 bg-slate-50 p-4 rounded-xl border-l-4 border-slate-900">
            {article.summary}
          </p>

          {/* Author Meta & Timestamp */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 text-xs md:text-sm text-slate-600 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-900 text-white font-black flex items-center justify-center text-sm shadow-xs">
                {article.source.charAt(0)}
              </div>
              <div>
                <span className="font-bold text-slate-900 block">{article.source}</span>
                <span className="text-slate-500 text-xs flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatFullDate(article.createdAt)} ({formatTimeAgo(article.createdAt)})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-slate-600">
                <Eye className="w-4 h-4 text-slate-400" />
                <strong>{article.views || 0}</strong> okunma
              </span>

              <button
                onClick={() => onLike(article.id)}
                className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
              >
                <Heart className="w-4 h-4 text-red-600 fill-red-500" />
                <span>{article.likes || 0} Beğeni</span>
              </button>
            </div>
          </div>

          {/* Header Image */}
          <div className="relative aspect-16/9 rounded-2xl overflow-hidden mb-8 bg-slate-100 border border-slate-200 shadow-sm">
            <img
              src={article.imageUrl}
              alt={article.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Article Full Body */}
          <div className="prose prose-slate max-w-none text-slate-800 text-base md:text-lg leading-relaxed space-y-6 font-sans">
            {paragraphs.map((p, idx) => (
              <p key={idx} className="text-slate-800 leading-relaxed font-normal">
                {p}
              </p>
            ))}
          </div>

          {/* Source Link */}
          {article.sourceUrl && (
            <div className="mt-8 p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs md:text-sm">
              <span className="text-slate-600">
                Orijinal Haber Kaynağı: <strong>{article.source}</strong>
              </span>
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-red-600 font-bold hover:underline"
              >
                <span>Kaynağa Git</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          )}

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-400">Etiketler:</span>
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium px-2.5 py-1 rounded-md transition cursor-pointer"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Share Bar */}
          <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl">
            <span className="font-bold text-slate-900 text-sm">Bu Haberi Paylaşın:</span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleShareWhatsApp}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2 rounded-lg transition cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </button>

              <button
                onClick={handleShareTwitter}
                className="flex items-center gap-1.5 bg-slate-900 hover:bg-black text-white text-xs font-bold px-3 py-2 rounded-lg transition cursor-pointer"
              >
                <Twitter className="w-4 h-4" />
                <span>X / Twitter</span>
              </button>

              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold px-3 py-2 rounded-lg transition cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
                <span>{copied ? 'Kopyalandı!' : 'Bağlantıyı Kopyala'}</span>
              </button>
            </div>
          </div>

          {/* Related Articles */}
          {relatedArticles.length > 0 && (
            <div className="mt-10 pt-8 border-t border-slate-200">
              <h3 className="text-lg font-black text-slate-900 font-serif mb-4 flex items-center gap-2">
                <span className="w-2 h-5 bg-red-600 rounded-xs"></span>
                İLGİNİZİ ÇEKEBİLİR
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedArticles.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => onSelectArticle(rel)}
                    className="group bg-white border border-slate-200 rounded-xl p-3 hover:border-slate-300 hover:shadow-xs transition cursor-pointer flex flex-col justify-between"
                  >
                    <div className="aspect-16/9 rounded-lg overflow-hidden mb-2 bg-slate-100">
                      <img
                        src={rel.imageUrl}
                        alt={rel.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                    </div>
                    <span className="text-[10px] text-red-600 font-bold uppercase">{rel.category}</span>
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-2 font-serif group-hover:text-red-600 transition">
                      {rel.title}
                    </h4>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
