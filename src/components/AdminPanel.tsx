import React, { useState, useEffect } from 'react';
import {
  Shield,
  Lock,
  Sparkles,
  Bot,
  RefreshCw,
  Plus,
  Trash2,
  Edit,
  Pin,
  Flame,
  AlertCircle,
  Terminal,
  Eye,
  Heart,
  X,
  FileText,
  LogOut,
  CheckCircle,
  Database
} from 'lucide-react';
import { NewsItem, FetchAiNewsResponse } from '../types';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  newsItems: NewsItem[];
  onRefreshNews: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  onClose,
  newsItems,
  onRefreshNews,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState('');

  // AI fetch state
  const [isFetchingAi, setIsFetchingAi] = useState(false);
  const [topicPrompt, setTopicPrompt] = useState('');
  const [fetchCount, setFetchCount] = useState(1);
  const [selectedAiCategory, setSelectedAiCategory] = useState('Tümü');
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [lastFetchResult, setLastFetchResult] = useState<FetchAiNewsResponse | null>(null);

  // Manual news form
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState<NewsItem | null>(null);

  // Confirmation Modals for Delete / Reset
  const [articleToDelete, setArticleToDelete] = useState<NewsItem | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    content: '',
    category: 'Gündem',
    imageUrl: '',
    source: 'Editör Masası',
    isBreaking: false,
    isPinned: false,
    tags: 'Gündem, SonDakika',
  });

  // Database status
  const [mongoDbConnected, setMongoDbConnected] = useState<boolean>(false);
  const [isTestingMongo, setIsTestingMongo] = useState<boolean>(false);
  const [mongoError, setMongoError] = useState<string | null>(null);
  const [customMongoUri, setCustomMongoUri] = useState<string>('');

  const handleCheckMongoConnection = async (uriOverride?: string) => {
    setIsTestingMongo(true);
    setMongoError(null);
    try {
      const token = getAdminToken();
      const res = await fetch('/api/admin/check-mongodb', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': token,
        },
        body: JSON.stringify({ customUri: uriOverride || customMongoUri || undefined }),
      });
      const data = await res.json();
      if (data.success) {
        setMongoDbConnected(true);
        setMongoError(null);
        setTerminalLogs((prev) => [
          ...prev,
          `✅ MongoDB Bağlantısı Başarılı: ${data.message || 'Veritabanı bağlandı.'}`,
        ]);
        onRefreshNews();
      } else {
        setMongoDbConnected(false);
        setMongoError(data.error || 'MongoDB bağlantısı kurulamadı.');
      }
    } catch (err: any) {
      setMongoDbConnected(false);
      setMongoError(err?.message || 'Ağ hatası oluştu.');
    } finally {
      setIsTestingMongo(false);
    }
  };

  // Check saved persistent token from cookie or localStorage
  const getAdminToken = () => {
    return localStorage.getItem('admin_token') || '';
  };

  const saveAdminToken = (token: string) => {
    localStorage.setItem('admin_token', token);
    document.cookie = `admin_token=${token}; path=/; max-age=31536000; SameSite=Lax`;
  };

  const clearAdminToken = () => {
    localStorage.removeItem('admin_token');
    document.cookie = 'admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    setIsAuthenticated(false);
  };

  useEffect(() => {
    if (isOpen) {
      // Check health for Mongo status
      fetch('/api/health')
        .then((res) => res.json())
        .then((data) => {
          if (data.mongoDbConnected) setMongoDbConnected(true);
        })
        .catch(() => {});

      const existingToken = getAdminToken();
      if (existingToken) {
        fetch('/api/admin/check-session', {
          headers: { 'x-admin-token': existingToken },
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.authenticated) {
              setIsAuthenticated(true);
              if (data.mongoDbConnected) setMongoDbConnected(true);
            } else {
              clearAdminToken();
            }
          })
          .catch(() => clearAdminToken());
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Handle Passcode Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasscodeError('');
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (data.success && data.token) {
        saveAdminToken(data.token);
        setIsAuthenticated(true);
      } else {
        setPasscodeError('Hatalı şifre! (Varsayılan: admin123)');
      }
    } catch (err) {
      setPasscodeError('Sunucu bağlantı hatası.');
    }
  };

  // Run Gemini AI Grounding Search & Generation
  const handleRunAiNewsFetcher = async () => {
    setIsFetchingAi(true);
    setTerminalLogs(['⏳ Gemini AI botu hazırlanıyor...']);
    setLastFetchResult(null);

    try {
      const res = await fetch('/api/admin/fetch-ai-news', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': getAdminToken(),
        },
        body: JSON.stringify({
          topicPrompt,
          count: fetchCount,
          categoryFilter: selectedAiCategory,
        }),
      });

      const data: FetchAiNewsResponse = await res.json();
      setLastFetchResult(data);

      if (data.logs) {
        setTerminalLogs(data.logs);
      }

      if (data.success) {
        onRefreshNews();
      }
    } catch (err: any) {
      setTerminalLogs((prev) => [
        ...prev,
        `❌ Hata oluştu: ${err.message || 'Haber taraması gerçekleştirilemedi.'}`,
      ]);
    } finally {
      setIsFetchingAi(false);
    }
  };

  // Toggle Pin / Breaking / Delete
  const handleTogglePin = async (article: NewsItem) => {
    try {
      await fetch(`/api/admin/news/${article.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': getAdminToken(),
        },
        body: JSON.stringify({ isPinned: !article.isPinned }),
      });
      onRefreshNews();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleBreaking = async (article: NewsItem) => {
    try {
      await fetch(`/api/admin/news/${article.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': getAdminToken(),
        },
        body: JSON.stringify({ isBreaking: !article.isBreaking }),
      });
      onRefreshNews();
    } catch (err) {
      console.error(err);
    }
  };

  const confirmDeleteArticle = async () => {
    if (!articleToDelete) return;
    try {
      const res = await fetch(`/api/admin/news/${articleToDelete.id}`, {
        method: 'DELETE',
        headers: { 'x-admin-token': getAdminToken() },
      });
      if (res.ok) {
        setTerminalLogs((prev) => [`✅ "${articleToDelete.title.slice(0, 30)}..." haberi başarıyla silindi.`]);
        onRefreshNews();
      } else {
        const errData = await res.json().catch(() => ({}));
        setTerminalLogs((prev) => [`❌ Silme hatası: ${errData.error || 'İşlem gerçekleştirilemedi.'}`]);
      }
    } catch (err: any) {
      console.error('Delete error:', err);
    } finally {
      setArticleToDelete(null);
    }
  };

  const confirmResetDatabase = async () => {
    try {
      const res = await fetch('/api/admin/reset-news', {
        method: 'POST',
        headers: { 'x-admin-token': getAdminToken() },
      });
      if (res.ok) {
        setTerminalLogs((prev) => ['🔄 Veritabanı başarıyla varsayılan haberlere sıfırlandı.']);
        onRefreshNews();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setShowResetModal(false);
    }
  };

  // Submit Manual News or Edit
  const handleSubmitManualNews = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        tags: formData.tags.split(',').map((t) => t.trim()),
      };

      if (editingArticle) {
        await fetch(`/api/admin/news/${editingArticle.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-token': getAdminToken(),
          },
          body: JSON.stringify(payload),
        });
      } else {
        await fetch('/api/admin/news', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-token': getAdminToken(),
          },
          body: JSON.stringify(payload),
        });
      }

      setShowAddModal(false);
      setEditingArticle(null);
      onRefreshNews();
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (article: NewsItem) => {
    setEditingArticle(article);
    setFormData({
      title: article.title,
      summary: article.summary,
      content: article.content,
      category: article.category,
      imageUrl: article.imageUrl,
      source: article.source,
      isBreaking: Boolean(article.isBreaking),
      isPinned: Boolean(article.isPinned),
      tags: article.tags ? article.tags.join(', ') : '',
    });
    setShowAddModal(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex justify-center p-2 sm:p-4 md:p-6 animate-fadeIn">
      <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200 flex flex-col max-h-[92vh]">
        {/* Modal Top Navigation */}
        <div className="bg-white text-slate-900 px-6 py-4 flex items-center justify-between border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-slate-900 text-white rounded-xl flex items-center justify-center font-bold shadow-xs">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-serif text-slate-900 flex items-center gap-2 flex-wrap">
                Yönetim Masası
                <span className="text-[10px] bg-slate-100 text-slate-700 border border-slate-200 font-semibold px-2 py-0.5 rounded-full font-sans">
                  Güvenli Oturum
                </span>
                {mongoDbConnected ? (
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold px-2 py-0.5 rounded-full font-sans flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    MongoDB Bağlı
                  </span>
                ) : (
                  <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 font-semibold px-2 py-0.5 rounded-full font-sans">
                    Yerel Veritabanı
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500">
                Otomatik Haber Taraması & İçerik Yönetim Paneli
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                onClick={clearAdminToken}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 flex items-center gap-1 transition"
                title="Çıkış Yap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Oturumu Kapat</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth Screen */}
        {!isAuthenticated ? (
          <div className="p-8 md:p-12 text-center max-w-md mx-auto my-auto w-full">
            <div className="w-14 h-14 bg-slate-100 text-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-200 shadow-2xs">
              <Lock className="w-7 h-7" />
            </div>

            <h3 className="text-xl font-bold text-slate-900 font-serif mb-1">
              Yönetici Doğrulaması
            </h3>
            <p className="text-slate-500 text-xs mb-6">
              Sisteme bir kez giriş yapmanız yeterlidir. Oturum çerezlerinize kaydedilecek ve tarayıcınızda sürekli açık kalacaktır.
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <input
                  type="password"
                  id="admin-passcode-input"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Giriş şifresi (varsayılan: admin123)..."
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl text-center text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
                  autoFocus
                />
              </div>

              {passcodeError && (
                <div className="p-3 bg-red-50 text-red-700 text-xs font-semibold rounded-xl flex items-center gap-2 justify-center border border-red-100">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{passcodeError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-black text-white font-bold py-3 px-6 rounded-xl transition shadow-xs cursor-pointer text-sm"
              >
                Giriş Yap ve Çerezi Kaydet
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Dashboard */
          <div className="p-4 md:p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/50">
            {/* MongoDB Connection Status Banner if disconnected */}
            {!mongoDbConnected && (
              <div className="bg-amber-50/90 border border-amber-200 rounded-xl p-4 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-2.5 text-slate-800 text-xs font-semibold">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                      <Database className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">
                        Veritabanı Modu: Yerel JSON (MongoDB Henüz Bağlanmadı)
                      </p>
                      <p className="text-[11px] text-slate-500 font-normal">
                        Haber verileriniz yerel sunucuda güvende. Bulut senkronizasyonu için MongoDB bağlantısını test edebilirsiniz.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleCheckMongoConnection()}
                    disabled={isTestingMongo}
                    className="bg-slate-900 hover:bg-black text-white text-xs font-bold px-3.5 py-2 rounded-lg transition flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50 shadow-xs"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isTestingMongo ? 'animate-spin' : ''}`} />
                    <span>{isTestingMongo ? 'Test Ediliyor...' : 'MongoDB Bağlantısını Kontrol Et'}</span>
                  </button>
                </div>

                {mongoError && (
                  <div className="bg-white border border-red-200 rounded-xl p-3.5 text-xs space-y-2.5 mt-2">
                    <p className="font-bold text-red-600 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                      MongoDB Bağlantı Hatası:
                    </p>
                    <div className="bg-slate-950 text-red-400 font-mono text-[11px] p-3 rounded-lg overflow-x-auto break-all select-all leading-relaxed border border-slate-800">
                      {mongoError}
                    </div>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      * İpucu: MongoDB Atlas panelinizden IP adres erişim kısıtlamasını (Network Access &rarr; 0.0.0.0/0) kaldırabilir veya kullanıcı/şifre bilgilerinizi kontrol edebilirsiniz.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <input
                        type="text"
                        placeholder="Özel MongoDB URI (opsiyonel): mongodb+srv://kullanici:sifre@cluster.mongodb.net/..."
                        value={customMongoUri}
                        onChange={(e) => setCustomMongoUri(e.target.value)}
                        className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 bg-slate-50"
                      />
                      <button
                        onClick={() => handleCheckMongoConnection(customMongoUri)}
                        disabled={isTestingMongo}
                        className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition cursor-pointer shrink-0 disabled:opacity-50 flex items-center justify-center gap-1.5"
                      >
                        <Database className="w-3.5 h-3.5" />
                        <span>{isTestingMongo ? 'Deneniyor...' : 'Yeni URI ile Bağlan'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Top Stat Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                <span className="text-xs text-slate-500 font-medium block mb-1">Yayınlanmış Haber</span>
                <span className="text-2xl font-bold text-slate-900">{newsItems.length}</span>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                <span className="text-xs text-slate-500 font-medium block mb-1">Otomatik Çekilen</span>
                <span className="text-2xl font-bold text-indigo-600 flex items-center gap-1">
                  <RefreshCw className="w-4 h-4" />
                  {newsItems.filter((n) => n.aiGenerated).length}
                </span>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                <span className="text-xs text-slate-500 font-medium block mb-1">Son Dakika</span>
                <span className="text-2xl font-bold text-slate-900 flex items-center gap-1">
                  <Flame className="w-5 h-5 text-amber-500" />
                  {newsItems.filter((n) => n.isBreaking).length}
                </span>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                <span className="text-xs text-slate-500 font-medium block mb-1">Toplam Okunma</span>
                <span className="text-2xl font-bold text-slate-900 flex items-center gap-1">
                  <Eye className="w-5 h-5 text-slate-400" />
                  {newsItems.reduce((acc, curr) => acc + (curr.views || 0), 0)}
                </span>
              </div>
            </div>

            {/* Auto Fetcher Box */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-xs relative overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-slate-100 text-slate-900 rounded-xl flex items-center justify-center font-bold border border-slate-200 shrink-0">
                    <Bot className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base md:text-lg font-bold text-slate-900 font-serif flex items-center gap-2">
                      Canlı İnternet Haber Taraması
                      <span className="bg-slate-100 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-slate-200">
                        Canlı Akış
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Son dakika Türkçe haber kaynaklarını canlı tarayarak çakışmayan güncel içerikleri sitemize ekler.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleRunAiNewsFetcher}
                  disabled={isFetchingAi}
                  className={`w-full md:w-auto px-5 py-2.5 rounded-xl font-bold text-xs text-white shadow-xs transition flex items-center justify-center gap-2 cursor-pointer ${
                    isFetchingAi
                      ? 'bg-slate-400 cursor-not-allowed'
                      : 'bg-slate-900 hover:bg-black active:scale-95'
                  }`}
                >
                  <RefreshCw className={`w-4 h-4 ${isFetchingAi ? 'animate-spin' : ''}`} />
                  <span>{isFetchingAi ? 'Taranıyor...' : 'Güncel Haberleri Otomatik Çek'}</span>
                </button>
              </div>

              {/* AI Controls */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Özel Konu Filtresi (İsteğe Bağlı):
                  </label>
                  <input
                    type="text"
                    value={topicPrompt}
                    onChange={(e) => setTopicPrompt(e.target.value)}
                    placeholder="Örn: Ekonomi, Teknoloji, Spor..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori:</label>
                  <select
                    value={selectedAiCategory}
                    onChange={(e) => setSelectedAiCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 font-medium"
                  >
                    <option value="Tümü">Tüm Kategoriler Karma</option>
                    <option value="Gündem">Gündem</option>
                    <option value="Teknoloji">Teknoloji</option>
                    <option value="Ekonomi">Ekonomi</option>
                    <option value="Spor">Spor</option>
                    <option value="Dünya">Dünya</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Haber Adedi:</label>
                  <select
                    value={fetchCount}
                    onChange={(e) => setFetchCount(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 font-medium cursor-pointer"
                  >
                    <option value={1}>1 Yeni Haber (Önerilen)</option>
                    <option value={2}>2 Yeni Haber</option>
                    <option value={3}>3 Yeni Haber</option>
                    <option value={4}>4 Yeni Haber</option>
                  </select>
                </div>
              </div>

              {/* Live Terminal Logs */}
              {terminalLogs.length > 0 && (
                <div className="bg-slate-900 text-slate-200 p-4 rounded-xl font-mono text-xs max-h-40 overflow-y-auto space-y-1.5 border border-slate-800">
                  <div className="text-slate-400 font-bold border-b border-slate-800 pb-1 mb-2 flex items-center gap-1.5">
                    <Terminal className="w-4 h-4 text-slate-300" />
                    <span>Haber Taraması İşlem Günlüğü</span>
                  </div>
                  {terminalLogs.map((log, idx) => (
                    <div key={idx} className="leading-relaxed">
                      {log}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* News Action Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <h3 className="text-base font-bold text-slate-900 font-serif flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-700" />
                <span>Yayınlanmış Haber Listesi ({newsItems.length})</span>
              </h3>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setEditingArticle(null);
                    setFormData({
                      title: '',
                      summary: '',
                      content: '',
                      category: 'Gündem',
                      imageUrl: '',
                      source: 'Editör Masası',
                      isBreaking: false,
                      isPinned: false,
                      tags: 'Gündem, Haber',
                    });
                    setShowAddModal(true);
                  }}
                  className="bg-slate-900 hover:bg-black text-white text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Manuel Haber Ekle</span>
                </button>

                <button
                  onClick={() => setShowResetModal(true)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium px-3 py-2 rounded-lg transition cursor-pointer border border-slate-200"
                >
                  Sıfırla
                </button>
              </div>
            </div>

            {/* News Management Table */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-50 text-slate-900 font-bold tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="p-3">Görsel</th>
                      <th className="p-3">Haber Başlığı</th>
                      <th className="p-3">Kategori</th>
                      <th className="p-3">Kaynak</th>
                      <th className="p-3">Durum</th>
                      <th className="p-3">İstatistik</th>
                      <th className="p-3 text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {newsItems.map((article) => (
                      <tr key={article.id} className="hover:bg-slate-50 transition">
                        <td className="p-3">
                          <img
                            src={article.imageUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-14 h-10 object-cover rounded-md border border-slate-200"
                          />
                        </td>

                        <td className="p-3 max-w-xs font-semibold text-slate-900">
                          <p className="line-clamp-2">{article.title}</p>
                          <span className="text-[10px] text-slate-400 font-normal">
                            {new Date(article.createdAt).toLocaleString('tr-TR')}
                          </span>
                        </td>

                        <td className="p-3">
                          <span className="bg-slate-100 text-slate-800 font-medium px-2 py-0.5 rounded-sm">
                            {article.category}
                          </span>
                        </td>

                        <td className="p-3 text-slate-600 font-medium">
                          {article.source}
                        </td>

                        <td className="p-3">
                          <div className="flex flex-col gap-1">
                            {article.isPinned && (
                              <span className="bg-amber-50 text-amber-800 font-semibold text-[10px] px-1.5 py-0.5 rounded-sm w-fit border border-amber-200">
                                📌 Manşet
                              </span>
                            )}
                            {article.isBreaking && (
                              <span className="bg-slate-100 text-slate-900 font-semibold text-[10px] px-1.5 py-0.5 rounded-sm w-fit border border-slate-300">
                                🔥 Son Dakika
                              </span>
                            )}
                            {article.aiGenerated && (
                              <span className="bg-indigo-50 text-indigo-700 font-semibold text-[10px] px-1.5 py-0.5 rounded-sm w-fit border border-indigo-100">
                                🤖 AI
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="p-3 text-slate-500">
                          <div className="flex items-center gap-2">
                            <span className="flex items-center gap-0.5"><Eye className="w-3 h-3" /> {article.views}</span>
                            <span className="flex items-center gap-0.5"><Heart className="w-3 h-3 text-rose-500" /> {article.likes}</span>
                          </div>
                        </td>

                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleTogglePin(article)}
                              className={`p-1.5 rounded-md border transition cursor-pointer ${
                                article.isPinned ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                              title="Manşet Yap"
                            >
                              <Pin className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleToggleBreaking(article)}
                              className={`p-1.5 rounded-md border transition cursor-pointer ${
                                article.isBreaking ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                              title="Son Dakika Yap"
                            >
                              <Flame className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => startEdit(article)}
                              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition cursor-pointer"
                              title="Düzenle"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => setArticleToDelete(article)}
                              className="p-1.5 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 rounded-md transition cursor-pointer"
                              title="Sil"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Manual News Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto border border-slate-200 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 font-serif">
                  {editingArticle ? 'Haber Düzenle' : 'Yeni Haber Oluştur'}
                </h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitManualNews} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Haber Başlığı:</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 text-sm font-semibold focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Kategori:</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 font-medium"
                    >
                      <option value="Gündem">Gündem</option>
                      <option value="Teknoloji">Teknoloji</option>
                      <option value="Ekonomi">Ekonomi</option>
                      <option value="Spor">Spor</option>
                      <option value="Dünya">Dünya</option>
                      <option value="Magazin">Magazin</option>
                      <option value="Yaşam">Yaşam</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Haber Kaynağı:</label>
                    <input
                      type="text"
                      value={formData.source}
                      onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Görsel Bağlantısı (URL):</label>
                  <input
                    type="url"
                    value={formData.imageUrl}
                    placeholder="https://images.unsplash.com/..."
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Spot Özet:</label>
                  <textarea
                    rows={2}
                    value={formData.summary}
                    onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Haber Detay Metni:</label>
                  <textarea
                    rows={6}
                    required
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 leading-relaxed"
                  />
                </div>

                <div className="flex items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-800">
                    <input
                      type="checkbox"
                      checked={formData.isBreaking}
                      onChange={(e) => setFormData({ ...formData, isBreaking: e.target.checked })}
                      className="w-4 h-4 text-slate-900 rounded"
                    />
                    <span>🔥 Son Dakika Olarak İşaretle</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-800">
                    <input
                      type="checkbox"
                      checked={formData.isPinned}
                      onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
                      className="w-4 h-4 text-amber-500 rounded"
                    />
                    <span>📌 Manşete Taşı</span>
                  </label>
                </div>

                <div className="pt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-100"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-slate-900 hover:bg-black text-white rounded-lg font-bold shadow-2xs"
                  >
                    Kaydet ve Yayınla
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* Article Delete Confirmation Modal */}
        {articleToDelete && (
          <div className="fixed inset-0 z-70 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 shadow-2xl">
              <div className="flex items-center gap-3 text-red-600">
                <div className="p-3 bg-red-100 rounded-full">
                  <Trash2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Haberi Sil</h3>
                  <p className="text-xs text-slate-500">Bu işlem geri alınamaz.</p>
                </div>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed font-medium bg-slate-50 p-3 rounded-lg border border-slate-200">
                "{articleToDelete.title}" haberini veritabanından kalıcı olarak silmek istediğinizden emin misiniz?
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setArticleToDelete(null)}
                  className="px-4 py-2 text-xs font-semibold border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteArticle}
                  className="px-5 py-2 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-2xs cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Evet, Haberi Sil</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reset Database Confirmation Modal */}
        {showResetModal && (
          <div className="fixed inset-0 z-70 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 shadow-2xl">
              <div className="flex items-center gap-3 text-amber-600">
                <div className="p-3 bg-amber-100 rounded-full">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Veritabanını Sıfırla</h3>
                  <p className="text-xs text-slate-500">Tüm eklenen veya düzenlenen haberler sıfırlanacak.</p>
                </div>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed">
                Tüm haber veritabanı ilk varsayılan haber listesine geri döndürülecektir. Devam etmek istiyor musunuz?
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  className="px-4 py-2 text-xs font-semibold border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="button"
                  onClick={confirmResetDatabase}
                  className="px-5 py-2 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow-2xs cursor-pointer"
                >
                  Sıfırla ve Yenile
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
