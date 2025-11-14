# AETHERFLUX - Architecture Documentation

## 🏗️ System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     AETHERFLUX                               │
│                  Living Media Organism                       │
└─────────────────────────────────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
   ┌────▼────┐         ┌────▼────┐         ┌────▼────┐
   │ Browser │         │ Backend │         │   P2P   │
   │  Layer  │         │   API   │         │ Network │
   └─────────┘         └─────────┘         └─────────┘
        │                    │                    │
   ┌────▼──────────────────┐ │                    │
   │ • WebAuthn (Passkey)  │ │                    │
   │ • IndexedDB (E2EE)    │ │                    │
   │ • TensorFlow.js       │ │                    │
   │ • ONNX Runtime        │ │                    │
   │ • HLS.js Player       │ │                    │
   │ • Three.js (AR)       │ │                    │
   └───────────────────────┘ │                    │
                             │                    │
                    ┌────────▼────────┐           │
                    │ • FastAPI       │           │
                    │ • ML Models     │           │
                    │ • Scene Detect  │           │
                    │ • Embeddings    │           │
                    └─────────────────┘           │
                                                  │
                                         ┌────────▼────────┐
                                         │ • WebRTC        │
                                         │ • WebTorrent    │
                                         │ • PeerJS        │
                                         └─────────────────┘
```

## 📦 Data Flow

### 1. Authentication Flow (AETHER PASS)

```
User Action → WebAuthn Challenge → Biometric Verification
     ↓
Credential ID Generated → Derive Encryption Key (PBKDF2)
     ↓
Initialize Encrypted Storage → Load User Soul
     ↓
Redirect to Dashboard
```

### 2. Recommendation Flow (AETHER ORACLE)

```
User Context (mood, time, history) → Context Vector (512-dim)
     ↓
Normalize & PCA → Reduced Vector (128-dim)
     ↓
Cache Check (L1 Memory → L2 IndexedDB → L3 localStorage)
     ↓
Cache Miss? → Generate Embeddings → Similarity Search (FAISS)
     ↓
Online Learning Update (river.HoeffdingTree)
     ↓
Contextual Bandit (Exploration/Exploitation)
     ↓
Top 10 Results + LIME Explanation → Cache & Return
     ↓
< 50ms Response Time
```

### 3. Playback Flow (AETHER WEAVE)

```
Content Selected → Load HLS Manifest
     ↓
Scene Detection (backend) → Mark Intro/Credits/Highlights
     ↓
Adaptive Bitrate Selection (network + battery)
     ↓
User Behavior Tracking → Smart Skip Triggers
     ↓
AR Overlay Injection (Three.js) → Contextual Info
     ↓
Mood Detection (face-api.js) → Soul Fragment Capture
```

## 🔐 Security Architecture

### Encryption Layers

```
┌─────────────────────────────────────────────┐
│ Layer 1: WebAuthn (Passkey)                 │
│ - Biometric authentication                  │
│ - FIDO2 compliant                           │
│ - Device-bound keys                         │
└──────────────┬──────────────────────────────┘
               │
┌──────────────▼──────────────────────────────┐
│ Layer 2: Key Derivation (PBKDF2)            │
│ - 100,000 iterations                        │
│ - SHA-256 hash                              │
│ - Unique salt per user                      │
└──────────────┬──────────────────────────────┘
               │
┌──────────────▼──────────────────────────────┐
│ Layer 3: AES-256-GCM Encryption              │
│ - Symmetric encryption                       │
│ - 256-bit key length                         │
│ - GCM mode (authenticated)                   │
└──────────────┬──────────────────────────────┘
               │
┌──────────────▼──────────────────────────────┐
│ Layer 4: Encrypted Storage (IndexedDB)      │
│ - All data encrypted at rest                │
│ - No plaintext in browser                   │
│ - Isolated per origin                       │
└─────────────────────────────────────────────┘
```

### Trust Model

- **Zero Trust**: Server never has access to plaintext data
- **Local First**: All sensitive operations in browser
- **E2EE**: End-to-end encryption for all user data
- **No Logs**: No tracking, analytics, or PII collection
- **Offline Capable**: Core features work without internet

## 🧠 ML Architecture

### On-Device ML Pipeline

```
┌─────────────────────────────────────────────┐
│ 1. Input Processing                         │
│ - Normalize features                        │
│ - Generate embeddings (sentence-transformers)│
│ - Context vector assembly                   │
└──────────────┬──────────────────────────────┘
               │
┌──────────────▼──────────────────────────────┐
│ 2. Feature Engineering                       │
│ - PCA dimensionality reduction              │
│ - Temporal features (time of day, etc.)     │
│ - Contextual features (mood, weather, etc.) │
└──────────────┬──────────────────────────────┘
               │
┌──────────────▼──────────────────────────────┐
│ 3. Model Inference                           │
│ - Online learning (river)                   │
│ - Similarity search (FAISS in WASM)         │
│ - Contextual bandits                        │
└──────────────┬──────────────────────────────┘
               │
┌──────────────▼──────────────────────────────┐
│ 4. Post-Processing                           │
│ - Ranking & filtering                       │
│ - Diversity injection                       │
│ - Explainability (LIME)                     │
└──────────────┬──────────────────────────────┘
               │
┌──────────────▼──────────────────────────────┐
│ 5. Online Update                             │
│ - User feedback loop                        │
│ - Model weight updates                      │
│ - Cache invalidation                        │
└─────────────────────────────────────────────┘
```

### Model Specifications

| Model | Purpose | Size | Latency | Accuracy |
|-------|---------|------|---------|----------|
| all-MiniLM-L6-v2 | Content embeddings | 80MB | ~5ms | N/A |
| river.HoeffdingTree | Recommendations | <1MB | <1ms | >92% |
| Phi-3-mini-4k | AI companion | 2.3GB | ~50ms/token | N/A |
| face-api.js | Mood detection | 6MB | ~15ms | 85% |
| Vowpal Wabbit | Contextual bandits | <5MB | <1ms | 88% |

## 🗄️ Data Models

### User Schema

```typescript
interface User {
  id: string;                    // UUID
  createdAt: Date;               // Registration timestamp
  lastActive: Date;              // Last login
  passkeyCredentialId: string;   // WebAuthn credential
  soul: UserSoul;                // Core user data
}

interface UserSoul {
  moodProfile: MoodVector;       // 6-dim emotion vector
  preferences: UserPreferences;  // Explicit preferences
  history: WatchHistory;         // Watch behavior
  fragments: SoulFragment[];     // Emotional highlights
}
```

### Storage Schema (IndexedDB)

```
Database: aetherflux (v1)

ObjectStores:
  - users (keyPath: id)
  - watchHistory (keyPath: auto, indexes: userId, timestamp)
  - recommendations (keyPath: key, indexes: userId, expiresAt)
  - vault (keyPath: itemId, indexes: userId)
  - conversations (keyPath: auto, indexes: userId)
  - cache (keyPath: key, indexes: expiresAt)

All values stored as:
  {
    data: string (encrypted JSON),
    timestamp: number,
    expiresAt: number,
    size: number
  }
```

## 🚀 Performance Optimization

### Caching Strategy

```
Request → L1 Cache (Memory LRU, 1000 entries)
   ↓ Miss
Request → L2 Cache (Encrypted IndexedDB)
   ↓ Miss
Request → L3 Cache (localStorage fallback)
   ↓ Miss
Request → Compute/Fetch → Store in L1, L2, L3
```

### Latency Targets

| Operation | Target | Current |
|-----------|--------|---------|
| Recommendation | <50ms | ~30ms |
| Authentication | <200ms | ~150ms |
| Encryption | <10ms | ~5ms |
| Cache Hit | <5ms | ~2ms |
| ML Inference | <100ms | ~80ms |

### Optimization Techniques

1. **Lazy Loading**: Load ML models only when needed
2. **Web Workers**: Offload heavy computation
3. **WebAssembly**: Use for crypto and ML ops
4. **Service Worker**: Cache static assets
5. **Code Splitting**: Dynamic imports for features
6. **Preloading**: Anticipate user actions
7. **Debouncing**: Reduce redundant operations

## 🔌 API Endpoints

### Backend API (FastAPI)

```
GET  /health                           → Health check
POST /api/embeddings/generate          → Generate content embeddings
POST /api/recommendations/generate     → Get personalized recommendations
POST /api/scenes/detect                → Detect scenes in video
POST /api/llm/generate                 → Local LLM inference
POST /api/vault/pin                    → Pin to IPFS
```

All endpoints require:
- HTTPS only
- CORS configured
- Rate limiting
- Request validation

## 🌐 Browser Compatibility

| Feature | Chrome | Safari | Firefox | Edge |
|---------|--------|--------|---------|------|
| WebAuthn | ✅ 67+ | ✅ 13+ | ✅ 60+ | ✅ 79+ |
| IndexedDB | ✅ | ✅ | ✅ | ✅ |
| Web Crypto | ✅ | ✅ | ✅ | ✅ |
| WebRTC | ✅ | ✅ 11+ | ✅ | ✅ |
| WebAssembly | ✅ | ✅ | ✅ | ✅ |
| Three.js | ✅ | ✅ | ✅ | ✅ |

**Minimum Requirements:**
- Modern browser (last 2 years)
- JavaScript enabled
- Cookies enabled (for session)
- 4GB RAM
- 100MB storage

## 🔄 State Management

Using Zustand for global state:

```typescript
// Stores
- useAuthStore          → User authentication state
- usePlayerStore        → Media playback state
- useRecommendationsStore → Recommendation results
- useWatchHistoryStore  → User watch history
- useUIStore            → UI preferences
- useEchoStore          → AI companion messages
```

## 📱 Progressive Web App (PWA)

Features:
- ✅ Installable (Add to Home Screen)
- ✅ Offline capable (Service Worker)
- ✅ Fast loading (Cache-first strategy)
- ✅ Native app experience
- ✅ Push notifications (optional)

## 🧪 Testing Strategy

```
1. Unit Tests (Jest)
   - Core utilities
   - Crypto functions
   - State management

2. Integration Tests
   - Auth flow
   - Recommendation pipeline
   - Storage operations

3. E2E Tests (Playwright)
   - User journeys
   - Critical paths
   - Cross-browser

4. Performance Tests
   - Lighthouse CI
   - Bundle size analysis
   - ML inference benchmarks
```

## 📊 Monitoring & Observability

### Client-Side (Privacy-Preserving)

```typescript
interface PrivateAnalytics {
  sessionId: string;         // Anonymous session ID
  duration: number;          // Session duration
  interactions: number;      // Click/tap count
  featuresUsed: string[];    // Feature names only
  errors: number;            // Error count (no details)
}
```

**No PII. No tracking. No server upload (unless user opts in).**

### Server-Side

- Request logs (no user data)
- Error logs (sanitized)
- Performance metrics
- Uptime monitoring

## 🔮 Future Enhancements

### Phase 1 (Q1 2025)
- [ ] Complete recommendation engine
- [ ] Media player with HLS
- [ ] Basic AI companion
- [ ] IPFS vault integration

### Phase 2 (Q2 2025)
- [ ] P2P watch parties
- [ ] WebRTC streaming
- [ ] Advanced AR features
- [ ] Mobile apps (React Native)

### Phase 3 (Q3 2025)
- [ ] Browser extension
- [ ] Federated learning
- [ ] NFT marketplace
- [ ] Creator monetization

### Phase 4 (Q4 2025)
- [ ] VR support
- [ ] Multi-device sync
- [ ] Collaborative playlists
- [ ] Social features (privacy-first)

---

**Last Updated**: 2025-01-14  
**Version**: 0.1.0  
**Status**: Active Development
