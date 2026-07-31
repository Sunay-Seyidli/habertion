import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { MongoClient, Db } from 'mongodb';
import { INITIAL_NEWS } from './src/data/initialNews.js';
import { NewsItem } from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DATA_DIR = path.join(process.cwd(), 'data');
const NEWS_FILE = path.join(DATA_DIR, 'news.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// MongoDB Setup
const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://habersite:3nT3fR%25Nu.z-vKn@habersite.9iitnqz.mongodb.net/?appName=habersite';

function safeMongoUri(rawUri: string): string {
  if (!rawUri) return rawUri;
  try {
    const match = rawUri.match(/^(mongodb(?:\+srv)?:\/\/)([^@]+)@(.+)$/i);
    if (match) {
      const prefix = match[1];
      const userpass = match[2];
      const rest = match[3];

      const parts = userpass.split(':');
      const user = parts[0];
      const pass = parts.slice(1).join(':');

      const fixCred = (str: string) => {
        let s = str;
        s = s.replace(/%(?![0-9a-fA-F]{2})/g, '%25');
        s = s.replace(/%25/g, '%2525');
        return s;
      };

      return `${prefix}${fixCred(user)}:${fixCred(pass)}@${rest}`;
    }
  } catch (e) {
    // ignore
  }
  return rawUri;
}

let mongoDbInstance: Db | null = null;
let isMongoConnecting = false;
let lastMongoError: string | null = null;

async function testConnectMongoDB(customUri?: string) {
  const rawUri = customUri || process.env.MONGODB_URI || MONGODB_URI;
  const uri = safeMongoUri(rawUri);
  try {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
    });
    await client.connect();
    const db = client.db('habersite');
    await db.command({ ping: 1 });
    mongoDbInstance = db;
    lastMongoError = null;

    const collection = mongoDbInstance.collection('news');
    const docs = await collection.find({}).sort({ createdAt: -1 }).toArray();
    if (docs && docs.length > 0) {
      newsDb = docs.map((doc: any) => {
        const { _id, ...rest } = doc;
        return rest as NewsItem;
      });
      newsDb.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      saveNewsToFile(newsDb);
    } else if (newsDb.length > 0) {
      await syncNewsToMongoDB(newsDb);
    }

    return {
      success: true,
      message: 'MongoDB veritabanı bağlantısı başarıyla kuruldu ve aktif edildi!',
    };
  } catch (err: any) {
    lastMongoError = err?.message || String(err);
    console.warn('⚠️ MongoDB connection test error:', lastMongoError);
    return {
      success: false,
      error: err?.message || 'MongoDB sunucusuna bağlanılamadı.',
    };
  }
}

async function initMongoDB() {
  if (mongoDbInstance || isMongoConnecting) return;
  isMongoConnecting = true;
  await testConnectMongoDB();
  isMongoConnecting = false;
}

function saveNewsToFile(news: NewsItem[]): void {
  try {
    fs.writeFileSync(NEWS_FILE, JSON.stringify(news, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving news file:', err);
  }
}

async function syncNewsToMongoDB(news: NewsItem[]) {
  if (!mongoDbInstance) return;
  try {
    const collection = mongoDbInstance.collection('news');
    for (const item of news) {
      await collection.updateOne(
        { id: item.id },
        { $set: item },
        { upsert: true }
      );
    }
  } catch (err: any) {
    console.warn('MongoDB sync notice:', err?.message);
  }
}

async function deleteNewsFromMongoDB(id: string) {
  if (!mongoDbInstance) return;
  try {
    const collection = mongoDbInstance.collection('news');
    await collection.deleteOne({ id });
  } catch (err: any) {
    console.warn('MongoDB delete notice:', err?.message);
  }
}

function saveNews(news: NewsItem[]): void {
  saveNewsToFile(news);
  syncNewsToMongoDB(news);
}

// Load news database
function loadNews(): NewsItem[] {
  try {
    if (fs.existsSync(NEWS_FILE)) {
      const raw = fs.readFileSync(NEWS_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data) && data.length > 0) {
        const filtered = data.filter(
          (item: NewsItem) => !item.id.startsWith('news-10')
        );
        filtered.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        return filtered;
      }
    }
  } catch (err) {
    console.error('Error loading news file:', err);
  }
  const seeded = [...INITIAL_NEWS].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  saveNewsToFile(seeded);
  return seeded;
}

let newsDb: NewsItem[] = loadNews();

// Category Specific Images
const defaultCategoryImages: Record<string, string[]> = {
  Teknoloji: [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1200&q=80',
  ],
  Ekonomi: [
    'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1200&q=80',
  ],
  Spor: [
    'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=1200&q=80',
  ],
  Dünya: [
    'https://images.unsplash.com/photo-1521295121783-8a321d551ad2?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
  ],
  Gündem: [
    'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80',
  ],
  Magazin: [
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
  ],
  Yaşam: [
    'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80',
  ],
};

function getCategoryDefaultImage(category: string, idx: number = 0): string {
  const images =
    defaultCategoryImages[category] || defaultCategoryImages['Gündem'];
  return images[idx % images.length];
}

function detectCategoryFromContent(
  title: string,
  content: string,
  defaultCat: NewsItem['category'] = 'Gündem'
): NewsItem['category'] {
  const text = (title + ' ' + content).toLowerCase();

  if (
    text.match(
      /yapay zeka|yazılım|teknoloji|telefon|samsung|apple|iphone|android|çip|nvidia|donanım|bilgisayar|siber|uzay|uygulama|robot/i
    )
  ) {
    return 'Teknoloji';
  }
  if (
    text.match(
      /dolar|euro|faiz|borsa|enflasyon|merkez bankası|fiyat|zam|ekonomi|piyasa|altın|vergi|finans|kredi/i
    )
  ) {
    return 'Ekonomi';
  }
  if (
    text.match(
      /futbol|maç|transfer|fenerbahçe|galatasaray|beşiktaş|trabzonspor|milli takım|şampiyon|lig|gol|basketbol|derbi|stadyum/i
    )
  ) {
    return 'Spor';
  }
  if (
    text.match(
      /abd|rusya|ukrayna|israil|gazze|avrupa|çin|bm|dünya|yunanistan|suriye|ingiltere|almanya|iran|filistin/i
    )
  ) {
    return 'Dünya';
  }
  if (text.match(/oyuncu|dizi|film|şarkıcı|konser|magazin|ünlü|albüm|tv/i)) {
    return 'Magazin';
  }
  if (text.match(/sağlık|beslenme|seyahat|yaşam|trend|psikoloji/i)) {
    return 'Yaşam';
  }
  if (text.match(/deprem|son dakika|acil|meteoroloji|uyarı|tsunami|patlama/i)) {
    return 'Son Dakika';
  }

  return defaultCat || 'Gündem';
}

interface RSSFeedSource {
  name: string;
  url: string;
  category: NewsItem['category'];
  siteUrl: string;
}

const REAL_TURKISH_RSS_FEEDS: RSSFeedSource[] = [
  {
    name: 'ShiftDelete.net',
    url: 'https://shiftdelete.net/feed',
    category: 'Teknoloji',
    siteUrl: 'https://shiftdelete.net',
  },
  {
    name: 'WebTekno',
    url: 'https://www.webtekno.com/rss.xml',
    category: 'Teknoloji',
    siteUrl: 'https://www.webtekno.com',
  },
  {
    name: 'DonanımHaber',
    url: 'https://www.donanimhaber.com/rss/tum/',
    category: 'Teknoloji',
    siteUrl: 'https://www.donanimhaber.com',
  },
  {
    name: 'NTV Son Dakika',
    url: 'https://www.ntv.com.tr/son-dakika.rss',
    category: 'Son Dakika',
    siteUrl: 'https://www.ntv.com.tr',
  },
  {
    name: 'NTV Teknoloji',
    url: 'https://www.ntv.com.tr/teknoloji.rss',
    category: 'Teknoloji',
    siteUrl: 'https://www.ntv.com.tr',
  },
  {
    name: 'NTV Gündem',
    url: 'https://www.ntv.com.tr/gundem.rss',
    category: 'Gündem',
    siteUrl: 'https://www.ntv.com.tr',
  },
  {
    name: 'NTV Ekonomi',
    url: 'https://www.ntv.com.tr/ekonomi.rss',
    category: 'Ekonomi',
    siteUrl: 'https://www.ntv.com.tr',
  },
  {
    name: 'TRT Haber Son Dakika',
    url: 'https://www.trthaber.com/sondakika_articles.rss',
    category: 'Gündem',
    siteUrl: 'https://www.trthaber.com',
  },
  {
    name: 'TRT Haber Ekonomi',
    url: 'https://www.trthaber.com/ekonomi_articles.rss',
    category: 'Ekonomi',
    siteUrl: 'https://www.trthaber.com',
  },
  {
    name: 'TRT Haber Teknoloji',
    url: 'https://www.trthaber.com/bilim_teknoloji_articles.rss',
    category: 'Teknoloji',
    siteUrl: 'https://www.trthaber.com',
  },
  {
    name: 'Ensonhaber',
    url: 'https://www.ensonhaber.com/rss/ensonhaber.xml',
    category: 'Gündem',
    siteUrl: 'https://www.ensonhaber.com',
  },
  {
    name: 'CNN Türk',
    url: 'https://www.cnnturk.com/feed/rss/all/news',
    category: 'Gündem',
    siteUrl: 'https://www.cnnturk.com',
  },
  {
    name: 'Hürriyet Gündem',
    url: 'https://www.hurriyet.com.tr/rss/gundem',
    category: 'Gündem',
    siteUrl: 'https://www.hurriyet.com.tr',
  },
];

function cleanHtmlText(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, '$1')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#039;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractImageFromXmlItem(itemXml: string): string | null {
  const enclosure =
    itemXml.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
  if (enclosure) return enclosure[1];

  const media = itemXml.match(
    /<media:(?:content|thumbnail)[^>]+url=["']([^"']+)["']/i
  );
  if (media) return media[1];

  const imgMatch = itemXml.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (
    imgMatch &&
    imgMatch[1] &&
    !imgMatch[1].includes('stat.') &&
    !imgMatch[1].includes('pixel')
  ) {
    return imgMatch[1];
  }

  return null;
}

async function extractRealImageFromArticlePage(articleUrl: string): Promise<string | null> {
  if (!articleUrl || !articleUrl.startsWith('http')) return null;
  try {
    const res = await fetch(articleUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const html = await res.text();

    const ogMatch =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i) ||
      html.match(/<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["']/i);

    if (ogMatch && ogMatch[1] && ogMatch[1].startsWith('http')) {
      return ogMatch[1];
    }
  } catch (err) {
    // Ignore fetch error, fallback gracefully
  }
  return null;
}

async function fetchRealTurkishRSSNews(
  topicPrompt: string,
  count: number = 1,
  categoryFilter?: string,
  existingTitles: string[] = []
): Promise<{ news: NewsItem[]; logs: string[] }> {
  const logs: string[] = [];
  logs.push(
    '📡 Canlı Türkçe haber kaynaklarından (ShiftDelete, WebTekno, TRT Haber, DonanımHaber) haberler çekiliyor...'
  );

  const isDuplicate = (title: string) => {
    const normNew = title.toLowerCase().replace(/[^a-z0-9ğüşıöç]/gi, ' ').replace(/\s+/g, ' ').trim();
    if (normNew.length < 5) return true;

    return existingTitles.some((t) => {
      const normEx = t.toLowerCase().replace(/[^a-z0-9ğüşıöç]/gi, ' ').replace(/\s+/g, ' ').trim();
      if (normEx === normNew) return true;
      if (normNew.length > 20 && normEx.length > 20 && normEx.slice(0, 20) === normNew.slice(0, 20)) return true;
      // Word overlap check (if > 70% of words match, consider duplicate)
      const wordsNew = normNew.split(' ').filter((w) => w.length > 3);
      const wordsEx = new Set(normEx.split(' ').filter((w) => w.length > 3));
      if (wordsNew.length >= 3) {
        const matching = wordsNew.filter((w) => wordsEx.has(w)).length;
        if (matching / wordsNew.length >= 0.7) return true;
      }
      return false;
    });
  };

  const results: NewsItem[] = [];

  const feedsToFetch = [...REAL_TURKISH_RSS_FEEDS].sort((a, b) => {
    if (categoryFilter && categoryFilter !== 'Tümü') {
      if (a.category === categoryFilter && b.category !== categoryFilter)
        return -1;
      if (b.category === categoryFilter && a.category !== categoryFilter)
        return 1;
    }
    return 0;
  });

  for (const feed of feedsToFetch) {
    if (results.length >= count) break;
    try {
      const response = await fetch(feed.url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
        signal: AbortSignal.timeout(5000),
      });

      if (!response.ok) continue;
      const xmlText = await response.text();
      const itemMatches = xmlText.match(/<item[\s\S]*?<\/item>/gi) || [];

      for (const itemXml of itemMatches) {
        if (results.length >= count) break;

        const rawTitle =
          itemXml.match(/<title[\s\S]*?>([\s\S]*?)<\/title>/i)?.[1] || '';
        const title = cleanHtmlText(rawTitle);

        if (!title || title.length < 5 || isDuplicate(title)) continue;

        const rawLink =
          itemXml.match(/<link[\s\S]*?>([\s\S]*?)<\/link>/i)?.[1] ||
          feed.siteUrl;
        const link = cleanHtmlText(rawLink) || feed.siteUrl;

        const rawDesc =
          itemXml.match(
            /<content:encoded[\s\S]*?>([\s\S]*?)<\/content:encoded>/i
          )?.[1] ||
          itemXml.match(
            /<description[\s\S]*?>([\s\S]*?)<\/description>/i
          )?.[1] ||
          '';

        const cleanDesc = cleanHtmlText(rawDesc);
        const summary =
          cleanDesc.slice(0, 180) + (cleanDesc.length > 180 ? '...' : '');
        const content =
          cleanDesc.length > 150
            ? cleanDesc
            : `${title}. ${cleanDesc} Detaylar için kaynağı ziyaret edin.`;

        if (topicPrompt && topicPrompt.trim().length > 0) {
          const q = topicPrompt.trim().toLowerCase();
          const matchesPrompt =
            title.toLowerCase().includes(q) || cleanDesc.toLowerCase().includes(q);
          if (!matchesPrompt && results.length < count) {
            continue;
          }
        }

        const category = detectCategoryFromContent(
          title,
          content,
          feed.category
        );

        let imageUrl = extractImageFromXmlItem(itemXml);
        if (!imageUrl || !imageUrl.startsWith('http')) {
          imageUrl = await extractRealImageFromArticlePage(link);
        }
        if (!imageUrl || !imageUrl.startsWith('http')) {
          imageUrl = getCategoryDefaultImage(category, results.length);
        }

        const article: NewsItem = {
          id: `rss-news-${Date.now()}-${results.length}-${Math.floor(
            Math.random() * 1000
          )}`,
          title,
          summary: summary || title,
          content,
          category,
          imageUrl,
          source: feed.name,
          sourceUrl: link,
          createdAt: new Date().toISOString(), // Guaranteed newest timestamp
          isBreaking: category === 'Son Dakika' || results.length === 0,
          isPinned: false,
          views: 0,
          likes: 0,
          tags: [category, feed.name, 'GüncelHaber'],
          aiGenerated: false,
        };

        results.push(article);
        existingTitles.push(title);
      }
    } catch (err: any) {
      console.warn(`RSS fetch notice for ${feed.name}:`, err?.message);
    }
  }

  logs.push(
    `✅ Gerçek kaynaklardan ${results.length} adet yeni haber başarıyla çekildi.`
  );
  return { news: results.slice(0, count), logs };
}

// Initialize Express App & MongoDB
export const app = express();
app.use(express.json({ limit: '10mb' }));

initMongoDB();

// Gemini AI Client helper
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY ortam değişkeni bulunamadı.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

  const ADMIN_SECRET_TOKEN =
    'token_adm_' +
    (process.env.ADMIN_PASSCODE || 'admin123') +
    '_session_key';

  const requireAdminAuth = (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    const token =
      req.headers['x-admin-token'] ||
      req.headers['authorization']?.replace('Bearer ', '');
    if (token === ADMIN_SECRET_TOKEN) {
      next();
    } else {
      res.status(401).json({
        success: false,
        error: 'Yetkisiz erişim. Geçerli oturum kimliği gerekli.',
      });
    }
  };

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      newsCount: newsDb.length,
      mongoDbConnected: Boolean(mongoDbInstance),
    });
  });

  // Live Market & Weather API Endpoint
  let cachedMarketData: any = null;
  let lastMarketFetchTime = 0;

  app.get('/api/market-weather', async (req, res) => {
    const NOW = Date.now();
    // Cache for 3 minutes (180,000 ms)
    if (cachedMarketData && NOW - lastMarketFetchTime < 180000) {
      res.json(cachedMarketData);
      return;
    }

    let usdRate = '36.42';
    let eurRate = '39.85';
    let goldGram = '3.140 TL';
    let usdChange = '+0.12%';
    let eurChange = '+0.08%';
    let goldChange = '+0.25%';

    let weatherCity = 'İstanbul';
    let weatherTemp = '28°C';
    let weatherCondition = 'Güneşli';

    // 1. Fetch Exchange Rates
    try {
      const exRes = await fetch('https://open.er-api.com/v6/latest/USD');
      if (exRes.ok) {
        const data = await exRes.json();
        if (data && data.rates) {
          const tryRate = data.rates.TRY;
          const eurInUsd = data.rates.EUR;
          const xauInUsd = data.rates.XAU; // Ounce gold in USD

          if (tryRate) {
            usdRate = tryRate.toFixed(2);
          }
          if (tryRate && eurInUsd) {
            eurRate = (tryRate / eurInUsd).toFixed(2);
          }
          if (tryRate && xauInUsd) {
            const ounceInUsd = 1 / xauInUsd;
            const gramInTry = (ounceInUsd * tryRate) / 31.1034768;
            goldGram = `${Math.round(gramInTry).toLocaleString('tr-TR')} TL`;
          }
        }
      }
    } catch (e) {
      console.warn('Currency API warning:', e);
    }

    // 2. Fetch Live Weather for Istanbul (Open-Meteo)
    try {
      const wRes = await fetch(
        'https://api.open-meteo.com/v1/forecast?latitude=41.0082&longitude=28.9784&current=temperature_2m,weather_code&timezone=Europe%2FIstanbul'
      );
      if (wRes.ok) {
        const wData = await wRes.json();
        if (wData && wData.current) {
          const temp = Math.round(wData.current.temperature_2m);
          weatherTemp = `${temp}°C`;
          const code = wData.current.weather_code;
          if (code === 0) weatherCondition = 'Açık Güneşli';
          else if (code >= 1 && code <= 3) weatherCondition = 'Parçalı Bulutlu';
          else if (code >= 45 && code <= 48) weatherCondition = 'Sisli';
          else if (code >= 51 && code <= 67) weatherCondition = 'Yağmurlu';
          else if (code >= 71 && code <= 77) weatherCondition = 'Kar Yağışlı';
          else if (code >= 80 && code <= 82) weatherCondition = 'Sağanak Yağışlı';
          else if (code >= 95) weatherCondition = 'Fırtınalı';
        }
      }
    } catch (e) {
      console.warn('Weather API warning:', e);
    }

    const now = new Date();
    const dateFormatted = now.toLocaleDateString('tr-TR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    cachedMarketData = {
      success: true,
      updatedAt: now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
      dateString: dateFormatted,
      rates: {
        usd: usdRate,
        usdChange,
        eur: eurRate,
        eurChange,
        gold: goldGram,
        goldChange,
      },
      weather: {
        city: weatherCity,
        temp: weatherTemp,
        condition: weatherCondition,
      },
    };

    lastMarketFetchTime = NOW;
    res.json(cachedMarketData);
  });

  // Get list of news (Public)
  app.get('/api/news', (req, res) => {
    let result = [...newsDb];
    const { search, category, sort } = req.query;

    if (category && category !== 'Tümü') {
      if (category === 'Son Dakika') {
        result = result.filter((item) => item.isBreaking || item.category === 'Son Dakika');
      } else {
        result = result.filter((item) => item.category === category);
      }
    }

    if (search && typeof search === 'string' && search.trim().length > 0) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.content.toLowerCase().includes(q) ||
          item.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (sort === 'popular') {
      result.sort((a, b) => (b.views || 0) - (a.views || 0));
    } else {
      // Sort newest first by timestamp
      result.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    res.json(result);
  });

  // Get single news item + increment view count
  app.get('/api/news/:id', (req, res) => {
    const itemIndex = newsDb.findIndex((n) => n.id === req.params.id);
    if (itemIndex === -1) {
      res.status(404).json({ error: 'Haber bulunamadı' });
      return;
    }

    newsDb[itemIndex].views = (newsDb[itemIndex].views || 0) + 1;
    saveNews(newsDb);
    res.json(newsDb[itemIndex]);
  });

  // Like article
  app.post('/api/news/:id/like', (req, res) => {
    const itemIndex = newsDb.findIndex((n) => n.id === req.params.id);
    if (itemIndex === -1) {
      res.status(404).json({ error: 'Haber bulunamadı' });
      return;
    }

    newsDb[itemIndex].likes = (newsDb[itemIndex].likes || 0) + 1;
    saveNews(newsDb);
    res.json({ likes: newsDb[itemIndex].likes });
  });

  // Admin Login
  app.post('/api/admin/verify', (req, res) => {
    const { passcode } = req.body;
    const expectedPasscode = process.env.ADMIN_PASSCODE || 'admin123';

    if (passcode === expectedPasscode) {
      res.json({
        success: true,
        token: ADMIN_SECRET_TOKEN,
        mongoDbConnected: Boolean(mongoDbInstance),
      });
    } else {
      res.status(401).json({ success: false, error: 'Hatalı admin şifresi' });
    }
  });

  app.get('/api/admin/check-session', (req, res) => {
    const token = req.headers['x-admin-token'];
    if (token === ADMIN_SECRET_TOKEN) {
      res.json({
        authenticated: true,
        mongoDbConnected: Boolean(mongoDbInstance),
      });
    } else {
      res.json({ authenticated: false });
    }
  });

  app.post('/api/admin/check-mongodb', requireAdminAuth, async (req, res) => {
    const { customUri } = req.body || {};
    if (mongoDbInstance && !customUri) {
      try {
        await mongoDbInstance.command({ ping: 1 });
        res.json({
          success: true,
          message: 'MongoDB veritabanı halihazırda aktif ve bağlı.',
        });
        return;
      } catch (pingErr) {
        mongoDbInstance = null;
      }
    }

    const testResult = await testConnectMongoDB(customUri);
    res.json(testResult);
  });

  // Add Manual News (Admin)
  app.post('/api/admin/news', requireAdminAuth, (req, res) => {
    const {
      title,
      summary,
      content,
      category,
      imageUrl,
      source,
      sourceUrl,
      isBreaking,
      isPinned,
      tags,
    } = req.body;

    if (!title || !content) {
      res.status(400).json({ error: 'Başlık ve içerik alanları zorunludur.' });
      return;
    }

    const cat = category || detectCategoryFromContent(title, content, 'Gündem');

    const newArticle: NewsItem = {
      id: `manual-news-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title,
      summary: summary || title,
      content,
      category: cat,
      imageUrl: imageUrl || getCategoryDefaultImage(cat, newsDb.length),
      source: source || 'Editör Masası',
      sourceUrl: sourceUrl || 'https://www.trthaber.com',
      createdAt: new Date().toISOString(),
      isBreaking: Boolean(isBreaking),
      isPinned: Boolean(isPinned),
      views: 0,
      likes: 0,
      tags: typeof tags === 'string' ? tags.split(',').map((t) => t.trim()) : [cat],
      aiGenerated: false,
    };

    newsDb.unshift(newArticle);
    saveNews(newsDb);
    res.json({ success: true, article: newArticle });
  });

  // Update News Item (Admin)
  app.put('/api/admin/news/:id', requireAdminAuth, (req, res) => {
    const targetId = String(req.params.id);
    const itemIndex = newsDb.findIndex((n) => String(n.id) === targetId);
    if (itemIndex === -1) {
      res.status(404).json({ error: 'Haber bulunamadı' });
      return;
    }

    const current = newsDb[itemIndex];
    const updated: NewsItem = {
      ...current,
      ...req.body,
      id: current.id,
    };

    newsDb[itemIndex] = updated;
    saveNews(newsDb);
    res.json({ success: true, article: updated });
  });

  // Delete News Item (Admin)
  app.delete('/api/admin/news/:id', requireAdminAuth, async (req, res) => {
    const targetId = String(req.params.id);
    const itemIndex = newsDb.findIndex((n) => String(n.id) === targetId);
    if (itemIndex === -1) {
      res.status(404).json({ success: false, error: 'Haber bulunamadı' });
      return;
    }

    const deleted = newsDb.splice(itemIndex, 1);
    saveNews(newsDb);
    await deleteNewsFromMongoDB(targetId);
    res.json({ success: true, deletedId: targetId, deleted });
  });

  // Reset News DB (Admin)
  app.post('/api/admin/reset-news', requireAdminAuth, (req, res) => {
    newsDb = [...INITIAL_NEWS].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    saveNews(newsDb);
    res.json({
      success: true,
      message: 'Veritabanı sıfırlandı.',
      count: newsDb.length,
    });
  });

  // Real News Fetcher & Auto-Publisher Endpoint
  app.post('/api/admin/fetch-ai-news', requireAdminAuth, async (req, res) => {
    const { topicPrompt, count: requestedCount, categoryFilter } = req.body;
    const count = Number(requestedCount) && Number(requestedCount) > 0 ? Number(requestedCount) : 1;

    const logs: string[] = [];
    logs.push(`📡 Canlı haber akış motoru başlatıldı (${count} adet haber talebi)...`);

    try {
      const existingTitles = newsDb.map((n) => n.title);
      logs.push(
        `📚 Veritabanında ${existingTitles.length} haber başlığı kontrol ediliyor...`
      );

      // 1. Fetch real news items from WebTekno, ShiftDelete, NTV, DonanımHaber, TRT, Ensonhaber, etc.
      logs.push('🌐 WebTekno, ShiftDelete, NTV, DonanımHaber, TRT ve Ensonhaber kaynaklarından gerçek haberler çekiliyor...');
      const rssResult = await fetchRealTurkishRSSNews(
        topicPrompt || '',
        count,
        categoryFilter,
        existingTitles
      );

      logs.push(...rssResult.logs);
      let realArticles = rssResult.news;

      // 2. Ensure real image extraction from article page HTML (og:image / twitter:image)
      for (let i = 0; i < realArticles.length; i++) {
        const item = realArticles[i];
        if (!item.imageUrl || item.imageUrl.includes('unsplash') || !item.imageUrl.startsWith('http')) {
          logs.push(`🖼️ "${item.source}" haberinden orijinal makale görseli çıkarılıyor...`);
          const ogImg = await extractRealImageFromArticlePage(item.sourceUrl);
          if (ogImg) {
            item.imageUrl = ogImg;
          }
        }
      }

      // 3. Optional: Enrich text paragraphs using Gemini while preserving exact real title, image, source & sourceUrl
      if (realArticles.length > 0) {
        try {
          const ai = getGeminiClient();
          logs.push('✍️ Çekilen gerçek haber özetleri detaylandırılıyor...');

          for (const item of realArticles) {
            try {
              const enrichPrompt = `Sen profesyonel bir Türkçe haber editörüsün.
Aşağıdaki gerçek haber başlığı ve özetini esas alarak 3 detaylı haber paragrafı ve 2 cümlelik ilgi çekici haber sporu kaleme al.

Haber Başlığı: "${item.title}"
Haber Kaynağı: ${item.source}
Mevcut Özet: ${item.summary}

Cevabını SADECE aşağıdaki JSON formatında ver (Markdown tırnakları ekleme):
{
  "summary": "1-2 cümlelik detaylı ve ilgi çekici haber sporu",
  "content": "Paragraf 1...\\n\\nParagraf 2...\\n\\nParagraf 3..."
}`;

              const enrichRes = await ai.models.generateContent({
                model: 'gemini-3.6-flash',
                contents: enrichPrompt,
                config: { temperature: 0.5 },
              });

              let raw = enrichRes.text || '';
              if (raw.includes('```json')) raw = raw.split('```json')[1].split('```')[0].trim();
              else if (raw.includes('```')) raw = raw.split('```')[1].split('```')[0].trim();

              const parsed = JSON.parse(raw);
              if (parsed.summary && parsed.summary.length > 10) item.summary = parsed.summary;
              if (parsed.content && parsed.content.length > 50) item.content = parsed.content;
            } catch (singleErr) {
              // Fallback to original RSS text
            }
          }
          logs.push('✨ Haber metinleri yayına hazır hale getirildi.');
        } catch (geminiErr) {
          logs.push('ℹ️ Metin detaylandırma atlandı, haber doğrudan yayımlanıyor.');
        }
      }

      // 4. Add new articles to memory & DB
      if (realArticles.length > 0) {
        newsDb = [...realArticles, ...newsDb];
        saveNews(newsDb);

        logs.push(
          `✅ ${realArticles.length} adet yeni ve gerçek haber orijinal görselleriyle sitemize başarıyla eklendi!`
        );
      } else {
        logs.push('ℹ️ Mevcut haberler ile çakıştığı için yeni haber bulunamadı.');
      }

      res.json({
        success: true,
        message: `${realArticles.length} yeni haber yayımlandı.`,
        addedCount: realArticles.length,
        news: realArticles,
        logs,
      });
    } catch (err: any) {
      console.error('Error fetching real news:', err);
      res.status(500).json({
        success: false,
        error: err?.message || 'Haberler çekilirken bir hata oluştu.',
        logs,
      });
    }
  });

  // Serve public folder for PWA, favicon, and static assets
  app.use(express.static(path.join(process.cwd(), 'public')));

  // Dynamic Sitemap XML for Google News & Search SEO
  app.get('/sitemap.xml', (req, res) => {
    res.header('Content-Type', 'application/xml');
    const baseUrl = 'https://habertion.com';
    const now = new Date().toISOString();

    const categories = [
      'Gündem',
      'Teknoloji',
      'Ekonomi',
      'Spor',
      'Dünya',
      'Magazin',
      'Yaşam',
      'Son Dakika',
    ];

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n`;

    // Main Homepage
    xml += `  <url>\n    <loc>${baseUrl}/</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>always</changefreq>\n    <priority>1.0</priority>\n  </url>\n`;

    // Category Pages
    categories.forEach((cat) => {
      xml += `  <url>\n    <loc>${baseUrl}/?category=${encodeURIComponent(cat)}</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>hourly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
    });

    // News Items
    newsDb.slice(0, 100).forEach((item) => {
      const itemDate = item.createdAt ? new Date(item.createdAt).toISOString() : now;
      xml += `  <url>\n`;
      xml += `    <loc>${baseUrl}/?newsId=${item.id}</loc>\n`;
      xml += `    <lastmod>${itemDate}</lastmod>\n`;
      xml += `    <changefreq>daily</changefreq>\n`;
      xml += `    <priority>0.9</priority>\n`;
      xml += `    <news:news>\n`;
      xml += `      <news:publication>\n        <news:name>Habertion</news:name>\n        <news:language>tr</news:language>\n      </news:publication>\n`;
      xml += `      <news:publication_date>${itemDate}</news:publication_date>\n`;
      xml += `      <news:title><![CDATA[${item.title}]]></news:title>\n`;
      xml += `    </news:news>\n`;
      xml += `  </url>\n`;
    });

    xml += `</urlset>`;
    res.send(xml);
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
    import('vite')
      .then(({ createServer: createViteServer }) => {
        createViteServer({
          server: { middlewareMode: true },
          appType: 'spa',
        }).then((vite) => {
          app.use(vite.middlewares);
        });
      })
      .catch((err) => {
        console.warn('Vite dev server skipped:', err?.message);
      });
  } else if (!process.env.VERCEL) {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  if (!process.env.VERCEL) {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Haber Portalı sunucusu http://0.0.0.0:${PORT} adresinde aktif.`);
    });
  }

  export default app;
