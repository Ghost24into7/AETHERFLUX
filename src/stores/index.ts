// ============================================================================
// AETHERFLUX - Global State Management (Zustand)
// ============================================================================

import { create } from 'zustand';
import { User, WatchItem, Content } from '@/types';

// ============================================================================
// Auth Store
// ============================================================================

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () => set({ user: null, isAuthenticated: false }),
}));

// ============================================================================
// Player Store
// ============================================================================

interface PlayerState {
  currentContent: Content | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  quality: string;
  isMuted: boolean;
  isFullscreen: boolean;
  setContent: (content: Content | null) => void;
  setPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setVolume: (volume: number) => void;
  setQuality: (quality: string) => void;
  toggleMute: () => void;
  toggleFullscreen: () => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  currentContent: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 1,
  quality: 'auto',
  isMuted: false,
  isFullscreen: false,
  setContent: (currentContent) => set({ currentContent }),
  setPlaying: (isPlaying) => set({ isPlaying }),
  setCurrentTime: (currentTime) => set({ currentTime }),
  setDuration: (duration) => set({ duration }),
  setVolume: (volume) => set({ volume, isMuted: volume === 0 }),
  setQuality: (quality) => set({ quality }),
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
  toggleFullscreen: () => set((state) => ({ isFullscreen: !state.isFullscreen })),
}));

// ============================================================================
// Recommendations Store
// ============================================================================

interface RecommendationsState {
  recommendations: Content[];
  isLoading: boolean;
  error: string | null;
  setRecommendations: (recs: Content[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearRecommendations: () => void;
}

export const useRecommendationsStore = create<RecommendationsState>((set) => ({
  recommendations: [],
  isLoading: false,
  error: null,
  setRecommendations: (recommendations) => set({ recommendations, error: null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error, isLoading: false }),
  clearRecommendations: () => set({ recommendations: [], error: null }),
}));

// ============================================================================
// Watch History Store
// ============================================================================

interface WatchHistoryState {
  history: WatchItem[];
  addItem: (item: WatchItem) => void;
  removeItem: (itemId: string) => void;
  clearHistory: () => void;
}

export const useWatchHistoryStore = create<WatchHistoryState>((set) => ({
  history: [],
  addItem: (item) => set((state) => ({
    history: [item, ...state.history.filter(i => i.contentId !== item.contentId)],
  })),
  removeItem: (itemId) => set((state) => ({
    history: state.history.filter(i => i.contentId !== itemId),
  })),
  clearHistory: () => set({ history: [] }),
}));

// ============================================================================
// UI Store
// ============================================================================

interface UIState {
  sidebarOpen: boolean;
  theme: 'dark' | 'light';
  settingsOpen: boolean;
  searchOpen: boolean;
  toggleSidebar: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleSettings: () => void;
  toggleSearch: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  theme: 'dark',
  settingsOpen: false,
  searchOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setTheme: (theme) => set({ theme }),
  toggleSettings: () => set((state) => ({ settingsOpen: !state.settingsOpen })),
  toggleSearch: () => set((state) => ({ searchOpen: !state.searchOpen })),
}));

// ============================================================================
// Echo (AI Companion) Store
// ============================================================================

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface EchoState {
  messages: Message[];
  isLoading: boolean;
  addMessage: (message: Message) => void;
  clearMessages: () => void;
  setLoading: (loading: boolean) => void;
}

export const useEchoStore = create<EchoState>((set) => ({
  messages: [],
  isLoading: false,
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message],
  })),
  clearMessages: () => set({ messages: [] }),
  setLoading: (isLoading) => set({ isLoading }),
}));
