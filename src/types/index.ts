// ============================================================================
// AETHERFLUX - Core Type Definitions
// ============================================================================

// User & Authentication Types
export interface User {
  id: string;
  createdAt: Date;
  lastActive: Date;
  passkeyCredentialId: string;
  soul: UserSoul;
}

export interface UserSoul {
  moodProfile: MoodVector;
  preferences: UserPreferences;
  history: WatchHistory;
  fragments: SoulFragment[];
}

export interface MoodVector {
  joy: number;
  sadness: number;
  anger: number;
  fear: number;
  surprise: number;
  disgust: number;
  timestamp: Date;
}

export interface UserPreferences {
  genres: string[];
  actors: string[];
  directors: string[];
  languages: string[];
  skipIntro: boolean;
  autoplay: boolean;
  quality: 'auto' | '4k' | '1080p' | '720p' | '480p';
}

// Watch History & Content Types
export interface WatchHistory {
  items: WatchItem[];
  lastUpdated: Date;
}

export interface WatchItem {
  contentId: string;
  title: string;
  type: 'movie' | 'series' | 'episode';
  watchedAt: Date;
  progress: number; // 0-1
  completed: boolean;
  rating?: number; // 1-5
  mood?: MoodVector;
  context: WatchContext;
}

export interface WatchContext {
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  weather?: string;
  location?: string;
  heartRate?: number;
  deviceType: 'mobile' | 'tablet' | 'desktop' | 'tv';
}

export interface Content {
  id: string;
  title: string;
  type: 'movie' | 'series';
  genres: string[];
  releaseYear: number;
  rating: number;
  duration: number; // in minutes
  description: string;
  poster: string;
  backdrop: string;
  cast: string[];
  director: string;
  embedding?: number[]; // 384-dim vector
  metadata: ContentMetadata;
}

export interface ContentMetadata {
  tmdbId?: string;
  imdbId?: string;
  language: string;
  country: string[];
  keywords: string[];
  seasons?: number;
  episodes?: number;
}

// Recommendation Types
export interface Recommendation {
  contentId: string;
  score: number;
  confidence: number;
  explanation: string;
  context: RecommendationContext;
}

export interface RecommendationContext {
  mood: MoodVector;
  time: Date;
  weather?: string;
  previousContent?: string[];
  socialRipple?: SocialRippleData;
}

export interface SocialRippleData {
  friendsWatching: string[];
  trending: string[];
  communityScore: number;
}

// AETHER VAULT Types
export interface VaultItem {
  id: string;
  contentId: string;
  ipfsCid: string;
  encryptionKey: string; // Encrypted with user's key
  createdAt: Date;
  size: number;
  type: 'movie' | 'series' | 'episode' | 'fragment';
  metadata: VaultMetadata;
}

export interface VaultMetadata {
  title: string;
  thumbnail: string;
  duration: number;
  tags: string[];
  mood?: MoodVector;
  timeCapsule?: {
    unlockDate: Date;
    message: string;
  };
}

export interface SoulFragment {
  id: string;
  contentId: string;
  timestamp: number; // in seconds
  duration: number;
  emotion: 'joy' | 'sadness' | 'surprise' | 'fear' | 'anger';
  intensity: number; // 0-1
  createdAt: Date;
  clipUrl?: string; // blob URL
}

// AETHER WEAVE Types
export interface Scene {
  start: number;
  end: number;
  type: 'intro' | 'credits' | 'action' | 'dialogue' | 'emotional';
  intensity: number;
  tags: string[];
}

export interface PlaybackState {
  contentId: string;
  currentTime: number;
  duration: number;
  playing: boolean;
  volume: number;
  quality: string;
  scenes: Scene[];
  skipIntro?: boolean;
  adaptiveBitrate: boolean;
}

// AETHER ECHO Types
export interface Conversation {
  id: string;
  userId: string;
  messages: Message[];
  startedAt: Date;
  lastMessageAt: Date;
  context: ConversationContext;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  mood?: MoodVector;
  embedding?: number[];
}

export interface ConversationContext {
  currentContent?: string;
  recentWatch: string[];
  userMood: MoodVector;
  sentiment: number; // -1 to 1
}

// AETHER RIPPLE Types
export interface WatchParty {
  id: string;
  hostId: string;
  contentId: string;
  participants: Participant[];
  startedAt: Date;
  syncEnabled: boolean;
  bioSyncEnabled: boolean;
}

export interface Participant {
  id: string;
  peerId: string;
  username: string;
  avatar?: string;
  heartRate?: number;
  mood?: MoodVector;
  reactions: Reaction[];
}

export interface Reaction {
  type: 'laugh' | 'cry' | 'surprised' | 'scared' | 'love';
  timestamp: number;
  intensity: number;
}

// Cache Types
export interface CacheEntry<T> {
  key: string;
  value: T;
  timestamp: Date;
  expiresAt: Date;
  size: number;
}

export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  entries: number;
}

// ML Model Types
export interface ModelConfig {
  name: string;
  version: string;
  type: 'embedding' | 'recommendation' | 'sentiment' | 'face-detection';
  path: string;
  quantized: boolean;
  size: number;
}

export interface EmbeddingModel {
  encode: (text: string) => Promise<number[]>;
  batchEncode: (texts: string[]) => Promise<number[][]>;
}

// Error Types
export interface AetherError {
  code: string;
  message: string;
  details?: unknown;
  timestamp: Date;
}

// Storage Types
export interface StorageOptions {
  encrypted: boolean;
  persistent: boolean;
  maxSize?: number;
}

export interface EncryptionKey {
  key: CryptoKey;
  iv: Uint8Array;
  salt: Uint8Array;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: AetherError;
  timestamp: Date;
}

// Passkey Types
export interface PasskeyCredential {
  id: string;
  publicKey: string;
  counter: number;
  createdAt: Date;
  lastUsed: Date;
  deviceName?: string;
}

// Analytics Types (Privacy-Preserving)
export interface PrivateAnalytics {
  sessionId: string;
  duration: number;
  interactions: number;
  featuresUsed: string[];
  errors: number;
  // NO PII - all aggregated locally
}
