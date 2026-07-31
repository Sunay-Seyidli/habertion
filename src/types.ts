export type CategoryType = 
  | 'Tümü'
  | 'Gündem'
  | 'Ekonomi'
  | 'Teknoloji'
  | 'Spor'
  | 'Dünya'
  | 'Magazin'
  | 'Yaşam'
  | 'Son Dakika';

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: Exclude<CategoryType, 'Tümü'>;
  imageUrl: string;
  source: string;
  sourceUrl?: string;
  createdAt: string; // ISO date string
  updatedAt?: string;
  isBreaking?: boolean;
  isPinned?: boolean;
  views: number;
  likes: number;
  tags: string[];
  aiGenerated?: boolean;
  originalHeadline?: string;
}

export interface FetchAiNewsRequest {
  topicPrompt?: string;
  count?: number;
  categoryFilter?: string;
}

export interface FetchAiNewsResponse {
  success: boolean;
  message: string;
  addedCount: number;
  skippedDuplicatesCount?: number;
  news?: NewsItem[];
  logs?: string[];
}
