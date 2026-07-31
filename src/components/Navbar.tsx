import React, { useState, useEffect } from 'react';
import { Search, Sparkles, Shield, Clock, TrendingUp, Sun, Flame, Menu, X } from 'lucide-react';
import { CategoryType } from '../types';

interface NavbarProps {
  selectedCategory: CategoryType;
  onSelectCategory: (cat: CategoryType) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenAdmin: () => void;
  totalNewsCount: number;
}

const CATEGORIES: CategoryType[] = [
  'Tümü',
  'Son Dakika',
  'Gündem',
  'Teknoloji',
  'Ekonomi',
  'Spor',
  'Dünya',
  'Magazin',
  'Yaşam'
];

export const Navbar: React.FC<NavbarProps> = ({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  totalNewsCount
}) => {
  const [currentDateString, setCurrentDateString] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [marketData, setMarketData] = useState<{
    rates: { usd: string; eur: string; gold: string };
    weather: { city: string; temp: string; condition: string };
    dateString?: string;
  }>({
    rates: { usd: '36.42', eur: '39.85', gold: '3.140 TL' },
    weather: { city: 'İstanbul', temp: '28°C', condition: 'Güneşli' }
  });

  const fetchLiveMarketAndWeather = async () => {
    try {
      const res = await fetch('/api/market-weather');
      if (res.ok) {
        const data = await res.json();
        if (data && data.success) {
          setMarketData({
            rates: data.rates,
            weather: data.weather,
            dateString: data.dateString
          });
          if (data.dateString) {
            setCurrentDateString(data.dateString);
          }
        }
      }
    } catch (err) {
      console.warn('Could not fetch market/weather data:', err);
    }
  };

  useEffect(() => {
    const updateDate = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      };
      setCurrentDateString(now.toLocaleDateString('tr-TR', options));
    };
    updateDate();
    fetchLiveMarketAndWeather();

    const interval = setInterval(() => {
      updateDate();
      fetchLiveMarketAndWeather();
    }, 120000); // 2 minutes

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
      {/* Top Bar (Date, Weather, Market Ticker) */}
      <div className="bg-slate-50 text-slate-600 text-xs py-2 px-4 border-b border-slate-200">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-4 text-slate-500">
            <span className="flex items-center gap-1.5 text-slate-800 font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              {currentDateString || '31 Temmuz 2026 Cuma'}
            </span>
            <span className="hidden sm:inline-block text-slate-300">|</span>
            <span className="hidden sm:flex items-center gap-1.5 text-slate-600 font-medium">
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              {marketData.weather.city} {marketData.weather.temp} <span className="text-slate-400">({marketData.weather.condition})</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-3 text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-emerald-600" />
                USD: <strong className="text-slate-900">{marketData.rates.usd} ₺</strong>
              </span>
              <span>
                EUR: <strong className="text-slate-900">{marketData.rates.eur} ₺</strong>
              </span>
              <span>
                ALTIN (GR): <strong className="text-slate-900">{marketData.rates.gold}</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header Logo & Search */}
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="cursor-pointer flex items-center gap-2.5" onClick={() => onSelectCategory('Tümü')}>
            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-2xs tracking-tighter">
              H
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black text-slate-900 tracking-tight font-serif">
                  HABER<span className="text-slate-700">TION</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-slate-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  CANLI GÜNDEM
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-normal">
                Güncel Türkiye ve Dünya Haber Portalı
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
          <div className="relative w-full">
            <input
              type="text"
              id="news-search-input"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Haberlerde ara (başlık, konu veya kelime)..."
              className="w-full pl-10 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Live Radar Indicator */}
        <div className="hidden lg:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700">
          <TrendingUp className="w-4 h-4 text-emerald-600" />
          <div>
            <div className="font-semibold text-slate-900 flex items-center gap-1">
              Canlı Haber Taraması
            </div>
            <div className="text-[10px] text-slate-500">
              {totalNewsCount} Haber Yayınlandı
            </div>
          </div>
        </div>

        {/* Mobile Toggle Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-4 pb-3">
        <div className="relative w-full">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Haber ara..."
            className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Category Tabs Bar */}
      <nav className={`bg-white border-t border-b border-slate-200 text-slate-800 ${mobileMenuOpen ? 'block' : 'hidden md:block'}`}>
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-stretch md:items-center overflow-x-auto scrollbar-none">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            const isTumu = cat === 'Tümü';
            const isSonDakika = cat === 'Son Dakika';
            const label = isTumu ? 'En Son Haberler' : cat;

            return (
              <button
                key={cat}
                id={`cat-tab-${cat}`}
                onClick={() => {
                  onSelectCategory(cat);
                  setMobileMenuOpen(false);
                }}
                className={`py-3 px-4 text-xs md:text-sm font-medium tracking-wide border-b-2 transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'border-red-600 text-red-600 font-bold bg-red-50/50'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {isTumu && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>}
                {isSonDakika && <Flame className="w-4 h-4 text-amber-500 animate-bounce" />}
                {label}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
};
