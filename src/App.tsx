import React, { useState, useEffect } from 'react';
import { NewsItem, CategoryType } from './types';
import { INITIAL_NEWS } from './data/initialNews';
import { Navbar } from './components/Navbar';
import { BreakingTicker } from './components/BreakingTicker';
import { HeroFeatured } from './components/HeroFeatured';
import { NewsGrid } from './components/NewsGrid';
import { ArticleModal } from './components/ArticleModal';
import { AdminPanel } from './components/AdminPanel';
import { CookieConsentModal } from './components/CookieConsentModal';
import { Footer } from './components/Footer';

export default function App() {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('Tümü');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [userInterests, setUserInterests] = useState<CategoryType[]>(() => {
    try {
      const saved = localStorage.getItem('habertion_user_interests');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Check URL path, hash, or query for /adm!n route
  useEffect(() => {
    const checkPath = () => {
      try {
        const path = decodeURIComponent(window.location.pathname.toLowerCase());
        const hash = decodeURIComponent(window.location.hash.toLowerCase());
        const search = decodeURIComponent(window.location.search.toLowerCase());
        if (
          path.includes('adm') ||
          hash.includes('admin') ||
          hash.includes('adm!n') ||
          search.includes('admin=true')
        ) {
          setIsAdminOpen(true);
        }
      } catch (e) {
        // Fallback for malformed URIs
        if (window.location.href.toLowerCase().includes('adm')) {
          setIsAdminOpen(true);
        }
      }
    };
    checkPath();
    window.addEventListener('hashchange', checkPath);
    window.addEventListener('popstate', checkPath);
    return () => {
      window.removeEventListener('hashchange', checkPath);
      window.removeEventListener('popstate', checkPath);
    };
  }, []);

  // Fetch all news from server with guaranteed client-side fallback
  const fetchNews = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/news');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setNewsItems(data);
        } else {
          setNewsItems(INITIAL_NEWS);
        }
      } else {
        setNewsItems(INITIAL_NEWS);
      }
    } catch (err) {
      console.warn('Sunucu API erişilemedi, varsayılan haber veritabanı gösteriliyor:', err);
      setNewsItems(INITIAL_NEWS);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  // Handle article view (increment view count)
  const handleSelectArticle = async (article: NewsItem) => {
    setSelectedArticle(article);
    try {
      const res = await fetch(`/api/news/${article.id}`);
      if (res.ok) {
        const updated = await res.json();
        // Update local news state view count
        setNewsItems((prev) =>
          prev.map((item) => (item.id === article.id ? updated : item))
        );
      }
    } catch (err) {
      console.error('Failed to increment view count:', err);
    }
  };

  // Handle like article
  const handleLikeArticle = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const res = await fetch(`/api/news/${id}/like`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setNewsItems((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, likes: data.likes } : item
          )
        );
        if (selectedArticle && selectedArticle.id === id) {
          setSelectedArticle({ ...selectedArticle, likes: data.likes });
        }
      }
    } catch (err) {
      console.error('Failed to like article:', err);
    }
  };

  const breakingNews = newsItems.filter((n) => n.isBreaking);
  const pinnedNews = newsItems.filter((n) => n.isPinned);
  const heroNews = pinnedNews.length > 0 ? pinnedNews : newsItems.slice(0, 4);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-slate-900 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAdmin={() => setIsAdminOpen(true)}
        totalNewsCount={newsItems.length}
      />

      {/* Breaking News Ticker */}
      <BreakingTicker
        breakingNews={breakingNews}
        onSelectArticle={handleSelectArticle}
      />

      {/* Hero Featured Headlines (only when no search and Tümü is selected) */}
      {!searchQuery && selectedCategory === 'Tümü' && newsItems.length > 0 && (
        <HeroFeatured
          newsItems={heroNews}
          onSelectArticle={handleSelectArticle}
        />
      )}

      {/* Main News Grid */}
      <main className="flex-1">
        {isLoading ? (
          <div className="py-20 text-center text-slate-500 font-medium">
            <div className="w-10 h-10 border-4 border-slate-900 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <span>Haber akışı güncelleniyor...</span>
          </div>
        ) : (
          <NewsGrid
            newsItems={newsItems}
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            userInterests={userInterests}
            onSelectArticle={handleSelectArticle}
            onLikeArticle={handleLikeArticle}
            onResetFilters={() => {
              setSelectedCategory('Tümü');
              setSearchQuery('');
            }}
          />
        )}
      </main>

      {/* Footer */}
      <Footer onOpenAdmin={() => setIsAdminOpen(true)} />

      {/* Cookie Consent & Preference Modal */}
      <CookieConsentModal
        onSavePreferences={(cats) => setUserInterests(cats)}
        savedInterests={userInterests}
      />

      {/* Article Detail Drawer/Modal */}
      <ArticleModal
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
        onLike={(id) => handleLikeArticle(id)}
        onDeleteArticle={async (id) => {
          const adminToken = localStorage.getItem('admin_token') || '';
          try {
            const res = await fetch(`/api/admin/news/${id}`, {
              method: 'DELETE',
              headers: { 'x-admin-token': adminToken },
            });
            if (res.ok) {
              setSelectedArticle(null);
              fetchNews();
            }
          } catch (err) {
            console.error('Failed to delete article:', err);
          }
        }}
        allNews={newsItems}
        onSelectArticle={handleSelectArticle}
      />

      {/* Admin Panel Modal (/adm!n) */}
      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        newsItems={newsItems}
        onRefreshNews={fetchNews}
      />
    </div>
  );
}
