import { NewsItem } from '../types';

export const INITIAL_NEWS: NewsItem[] = [
  {
    id: 'news-1',
    title: 'Yerli Çip Teknolojisinde Tarihi Adım: Türkiye İlk Milli Mikroişlemcisini Seriye Alıyor',
    summary: 'Savunma ve sanayi çip ihtiyacını karşılayacak olan yeni nesil yerli mikroişlemci mimarisi seribaşı testlerini başarıyla tamamladı.',
    content: `Türkiye'nin yarı iletken teknolojilerindeki bağımsızlık hamlesi önemli bir eşiği daha aştı. Sanayi ve Teknoloji Bakanlığı ile TÜBİTAK ortaklığında yürütülen milli mikroişlemci projesinde seri üretim aşamasına geçildiği açıklandı.\n\nYüksek performanslı ve düşük güç tüketimli RISC-V mimarisi üzerine inşa edilen yeni çip, özellikle savunma sanayii, elektrikli araçlar, yerli beyaz eşya ve IoT cihazlarında kullanılmak üzere tasarlandı. Yetkililer, ilk etapta yıllık 5 milyon adetlik üretim kapasitesine ulaşılacağını vurguladı.`,
    category: 'Teknoloji',
    imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    source: 'TRT Haber',
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    likes: 412,
    views: 3250,
    tags: ['Çip', 'Teknoloji', 'Milli Teknoloji', 'TÜBİTAK'],
    isBreaking: true
  },
  {
    id: 'news-2',
    title: 'Merkez Bankası Faiz Kararını Açıkladı: Piyasaların Gözü Yeni Ekonomik Adımlarda',
    summary: 'Para Politikası Kurulu (PPK) yılın kritik faiz kararını kamuoyuyla paylaştı. Dolar/TL ve Euro paritesinde ilk tepkiler şekillendi.',
    content: `Türkiye Cumhuriyet Merkez Bankası (TCMB) Para Politikası Kurulu, politika faizine ilişkin kararını duyurdu. Kurul, enflasyon patikasındaki iyileşmeyi göz önünde bulundurarak politika faizini sabitleme kararı aldı.\n\nKarar metninde, dezenflasyon sürecinin kararlılıkla sürdürüleceği ve küresel piyasalardaki oynaklığa karşı ihtiyatlı duruşun korunacağı ifade edildi. Kararın ardından Borsa İstanbul BIST 100 endeksinde pozitif ivme gözlemlendi.`,
    category: 'Ekonomi',
    imageUrl: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&q=80',
    source: 'NTV',
    createdAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
    likes: 289,
    views: 4890,
    tags: ['Ekonomi', 'Merkez Bankası', 'Faiz', 'Dolar', 'Borsa'],
    isBreaking: true
  },
  {
    id: 'news-3',
    title: 'Kuantum Bilgisayarlarda Devrim: Türk Bilim İnsanlarından Yeni Algoritma Başarısı',
    summary: 'Türk araştırmacılar, kuantum sistemlerdeki hata oranını %80 azaltan patentli matematiksel modeli uluslararası bilim dergisinde yayımladı.',
    content: `İstanbul Teknik Üniversitesi ve MIT işbirliğiyle yürütülen kuantum hesaplama araştırmasında tarihi bir başarıya imza atıldı. Dr. Selin Yılmaz liderliğindeki ekip, kuantum kubitlerinin çevre gürültüsünden etkilenmesini önleyen yeni bir hata düzeltme algoritması geliştirdi.\n\nGeliştirilen sistem sayesinde kuantum bilgisayarların karmaşık ilaç moleküllerini simüle etmesi ve yapay zeka modellerini saniyeler içinde eğitmesi mümkün hale geliyor.`,
    category: 'Teknoloji',
    imageUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
    source: 'WebTekno',
    createdAt: new Date(Date.now() - 150 * 60 * 1000).toISOString(),
    likes: 567,
    views: 2940,
    tags: ['Kuantum', 'Bilim', 'Teknoloji', 'Yapay Zeka'],
    isBreaking: false
  },
  {
    id: 'news-4',
    title: 'Şampiyonlar Ligi Sezonu Başlıyor: Temsilcilerimizin Rakipleri Zirve Mücadelesinde',
    summary: 'Avrupa futbolunun en prestijli turnuvasında grupların ilk haftası nefes kesen karşılaşmalara sahne oluyor.',
    content: `UEFA Şampiyonlar Ligi'nde yeni formatın heyecanı açılış haftası maçlarıyla start alıyor. Temsilcilerimiz hazırlıklarını tam kadro tamamlarken, teknik direktörler düzenlenen basın toplantılarında iddialı mesajlar verdi.\n\nFutbol otoriteleri, yeni lig formatının takımlar arasındaki rekabeti artıracağını ve son haftaya kadar heyecanın zirvede kalacağını belirtiyor.`,
    category: 'Spor',
    imageUrl: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80',
    source: 'CNN Türk',
    createdAt: new Date(Date.now() - 210 * 60 * 1000).toISOString(),
    likes: 830,
    views: 6120,
    tags: ['Spor', 'Futbol', 'Şampiyonlar Ligi', 'UEFA'],
    isBreaking: false
  },
  {
    id: 'news-5',
    title: 'İklim Zirvesinde Tarihi Mutabakat: Temiz Enerjiye 1 Trilyon Dolarlık Fon',
    summary: 'Dünya liderleri küresel ısınmayı sınırlama hedefi doğrultusunda emisyon azaltım şartlarını yeniledi.',
    content: `Cenevre'de düzenlenen Uluslararası İklim Zirvesi, tarihi bir anlaşmayla sona erdi. 140'tan fazla ülke temsilcisi, gelişmekte olan ülkelerin yeşil enerji dönüşümünü finanse etmek üzere yıllık 1 trilyon dolarlık uluslararası fon kurulması konusunda uzlaştı.\n\nAnlaşma kapsamında rüzgar ve güneş enerjisi yatırımlarına devlet teşviklerinin artırılması ve kademeli olarak fosil yakıt sübvansiyonlarının kaldırılması hedefleniyor.`,
    category: 'Dünya',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    source: 'TRT Haber',
    createdAt: new Date(Date.now() - 300 * 60 * 1000).toISOString(),
    likes: 195,
    views: 1850,
    tags: ['Dünya', 'İklim', 'Çevre', 'Enerji'],
    isBreaking: false
  },
  {
    id: 'news-6',
    title: 'Otomotiv Sektöründe Çinli ve Avrupalı Devlerin Yeni Nesil Batarya Yarışı',
    summary: 'Sodyum-iyon batarya teknolojisi elektrikli araç fiyatlarını %35 oranında düşürmeye hazırlanıyor.',
    content: `Elektrikli araç dönüşümünde en büyük maliyet kalemi olan lityum bataryalara alternatif olarak geliştirilen sodyum-iyon hücreli yeni nesil bataryaların seri üretimi başladı. Şarj sürelerini 10 dakikanın altına indiren bu teknoloji, kış şartlarında menzil kaybını da engelliyor.`,
    category: 'Teknoloji',
    imageUrl: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1200&q=80',
    source: 'ShiftDelete',
    createdAt: new Date(Date.now() - 360 * 60 * 1000).toISOString(),
    likes: 340,
    views: 3110,
    tags: ['Elektrikli Araç', 'Batarya', 'Teknoloji', 'Otomotiv'],
    isBreaking: false
  },
  {
    id: 'news-7',
    title: 'Akdeniz Sahillerinde Turizm Rekoru: 2026 Sezonunda Hedefler Aşıldı',
    summary: 'Kültür ve Turizm Bakanlığı verilerine göre Türkiye bu yıl ziyaretçi sayısında tüm zamanların rekorunu kırdı.',
    content: `Türkiye turizmi 2026 yılında altın çağını yaşıyor. Antalya, Muğla ve İzmir başta olmak üzere kıyı kentlerindeki otel doluluk oranları %95 seviyesine ulaşırken, kültür turizminde de Kapadokya ve Göbeklitepe ziyaretçi akınına uğradı.`,
    category: 'Gündem',
    imageUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80',
    source: 'Hürriyet',
    createdAt: new Date(Date.now() - 420 * 60 * 1000).toISOString(),
    likes: 210,
    views: 2450,
    tags: ['Turizm', 'Gündem', 'Ekonomi', 'Antalya'],
    isBreaking: false
  },
  {
    id: 'news-8',
    title: 'Yapay Zeka Destekli Erken Teşhis Kiti Dünya Tıp Literatürüne Girdi',
    summary: 'Hacettepe Üniversitesi araştırmacıları kanser hücrelerini kan testinden 5 dakika içinde tespit eden biySensör geliştirdi.',
    content: `Tıp dünyası Türk araştırmacıların çığır açan keşfini konuşuyor. Nano-teknoloji ve yapay zeka algoritmalarını birleştiren mikro akışkan çip, sadece bir damla kandan biyomarker analizi yaparak tümör varlığını henüz semptom göstermeden tespit edebiliyor.`,
    category: 'Yaşam',
    imageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80',
    source: 'DonanımHaber',
    createdAt: new Date(Date.now() - 480 * 60 * 1000).toISOString(),
    likes: 950,
    views: 7800,
    tags: ['Sağlık', 'Tıp', 'Yapay Zeka', 'Yaşam'],
    isBreaking: true
  }
];


