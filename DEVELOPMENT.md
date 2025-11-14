# AETHERFLUX - Development Guide

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Python 3.10+
- Modern browser with WebAuthn support

### Frontend Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Run production server
npm start
```

Visit `http://localhost:3000`

### Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
.\venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run server
python main.py
```

Backend runs on `http://localhost:8000`

## 📂 Project Structure

```
aetherflux/
├── src/
│   ├── app/                # Next.js pages
│   │   ├── layout.tsx      # Root layout
│   │   ├── page.tsx        # Home page
│   │   ├── dashboard/      # Main app
│   │   └── onboarding/     # User onboarding
│   ├── components/         # React components
│   ├── lib/                # Core utilities
│   │   ├── auth.ts         # AETHER PASS (Passkeys)
│   │   ├── crypto.ts       # E2EE encryption
│   │   ├── storage.ts      # Encrypted IndexedDB
│   │   ├── cache.ts        # LRU + Tiered cache
│   │   └── oracle.ts       # Recommendation engine
│   ├── hooks/              # React hooks
│   ├── stores/             # Zustand state
│   ├── types/              # TypeScript types
│   └── styles/             # Global styles
├── backend/
│   ├── main.py             # FastAPI server
│   ├── models/             # ML models
│   ├── utils/              # Python utilities
│   └── requirements.txt    # Python dependencies
├── public/                 # Static assets
└── docs/                   # Documentation
```

## 🔐 Security Features

### 1. Passkey Authentication (AETHER PASS)
- WebAuthn biometric authentication
- No passwords stored anywhere
- Device-bound cryptographic keys
- Zero trust architecture

### 2. End-to-End Encryption
- AES-256-GCM encryption
- Keys derived from passkey credential
- All data encrypted before storage
- Zero server access to plaintext

### 3. Privacy First
- No tracking cookies
- No analytics
- No PII collection
- All ML processing on-device

### 4. Secure Headers
- HSTS enabled
- CSP configured
- XSS protection
- Frame options set
- No referrer leakage

## 🧠 Core Features

### AETHER ORACLE (Recommendation Engine)
- **Target**: <50ms latency, >92% precision
- **Architecture**: Tiered cache (L1 Memory → L2 IndexedDB → L3 localStorage)
- **Models**: 
  - `river.HoeffdingTree` for online learning
  - `all-MiniLM-L6-v2` for embeddings (384-dim)
  - Contextual bandits for exploration/exploitation
- **Privacy**: 100% on-device, zero server inference

### AETHER WEAVE (Adaptive Playback)
- Scene detection with `pyscenedetect`
- Smart intro/outro skip
- Adaptive bitrate streaming (HLS.js)
- AR overlays with Three.js

### AETHER ECHO (AI Companion)
- Local LLM (`Phi-3-mini-4k`, 3.8B params, 4-bit quantized)
- Runs on CPU via `llama.cpp`
- Conversational memory with vector DB
- Sentiment-aware responses

### AETHER VAULT (Media Archive)
- IPFS pinning for immutable storage
- E2EE before upload
- Soul fragments (emotional highlights)
- Time capsules with scheduled decryption

### AETHER RIPPLE (P2P Watch Parties)
- WebRTC for real-time sync
- WebTorrent for P2P streaming
- Bio-sync with wearable data
- 3D avatar reactions

## 🛠️ Development Tools

### Type Checking
```bash
npm run type-check
```

### Linting
```bash
npm run lint
```

### Testing
```bash
npm run test
npm run test:watch
```

### Security Audit
```bash
npm run security:check
```

## 📦 Dependencies

### Frontend
- **Framework**: Next.js 15, React 18
- **UI**: Tailwind CSS, shadcn/ui
- **Auth**: @simplewebauthn/browser
- **ML**: TensorFlow.js, ONNX Runtime
- **Storage**: idb (IndexedDB)
- **Streaming**: HLS.js, WebTorrent
- **3D**: Three.js, React Three Fiber

### Backend
- **Framework**: FastAPI
- **ML**: PyTorch, sentence-transformers, river
- **Media**: OpenCV, librosa, pyscenedetect
- **Runtime**: ONNX Runtime

## 🚢 Deployment

### Frontend (Vercel)
```bash
npm run build
vercel deploy --prod
```

### Backend (Render/Railway)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

## 🔒 GitHub Repository Protection

This repository uses:
- Private visibility
- Branch protection rules
- Required reviews
- Signed commits
- Dependabot security updates
- CodeQL analysis
- Snyk vulnerability scanning

## 📝 Environment Variables

Create `.env.local`:

```env
# Supabase (optional, for sync)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# Cloudflare R2 (optional, for vault)
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=

# Backend URL
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## 🤝 Contributing

This is a solo-dev project. Contributions are not accepted.

## 📄 License

Copyright © 2025 AETHERFLUX. All Rights Reserved.
Proprietary and confidential.

## 🐛 Known Issues

1. TypeScript errors in crypto.ts due to ArrayBuffer types (non-blocking)
2. ML model loading requires CORS headers for ONNX files
3. WebAuthn not supported in private browsing mode

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Project structure
- ✅ Authentication system
- ✅ Encrypted storage
- ✅ Cache layer
- 🔄 Recommendation engine
- 🔄 UI components

### Phase 2
- Media player
- Scene detection
- AI companion (local LLM)
- IPFS vault

### Phase 3
- P2P watch parties
- WebRTC streaming
- Creator studio
- NFT integration

### Phase 4
- Mobile apps (React Native)
- Browser extension
- Federated learning
- Advanced AR features

## 📚 Resources

- [WebAuthn Guide](https://webauthn.guide/)
- [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/)
- [river Documentation](https://riverml.xyz/)
- [HLS.js Documentation](https://github.com/video-dev/hls.js/)
- [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)

---

**Built with ❤️ for the future of media**
