# ⚡ AETHERFLUX - Quick Start

## 🎯 Get Running in 5 Minutes

### 1. Install Dependencies (First Time Only)

```bash
npm install
```

✅ Already done! (1010 packages installed)

### 2. Start Development Server

```bash
npm run dev
```

Open browser: **http://localhost:3000**

### 3. Test Authentication

1. Click **"Create Soul"**
2. Your device will prompt for biometric authentication (fingerprint/face)
3. Approve the passkey creation
4. You're in! 🎉

---

## 🔧 Backend (Optional - For ML Features)

### Setup Python Environment

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
.\venv\Scripts\activate

# Activate (Linux/Mac)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run server
python main.py
```

Backend runs on: **http://localhost:8000**

---

## 🐛 Common Issues

### Port Already in Use

```bash
# Kill process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Kill process on port 3000 (Linux/Mac)
lsof -ti:3000 | xargs kill -9
```

### WebAuthn Not Working

- ✅ Use **Chrome, Safari, Edge, or Firefox** (latest version)
- ✅ **Not in incognito/private mode**
- ✅ On **localhost** or **HTTPS** (production)

### Dependencies Installation Failed

```bash
# Try with legacy peer deps flag
npm install --legacy-peer-deps

# Or force
npm install --force
```

### Module Not Found Errors

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## 📂 Project Structure Overview

```
aetherflux/
├── src/
│   ├── app/              # Next.js pages
│   ├── components/       # React components (to be added)
│   ├── lib/              # Core utilities
│   │   ├── auth.ts       # Authentication
│   │   ├── crypto.ts     # Encryption
│   │   ├── storage.ts    # Database
│   │   ├── cache.ts      # Caching
│   │   └── utils.ts      # Helpers
│   ├── stores/           # State management
│   └── types/            # TypeScript types
├── backend/              # FastAPI server
├── public/               # Static assets
└── docs/                 # Documentation
```

---

## 🎨 What You'll See

### Home Page
- **Hero section** with project tagline
- **Feature cards** (Zero Trust, Local AI, Forever Yours)
- **Auth buttons** (Create Soul / Return to Soul)

### After Authentication
- **Dashboard** (coming next)
- Your personalized feed
- AI recommendations
- Media player

---

## 🚀 Push to GitHub

### Option 1: Use Setup Script (Recommended)

```bash
# Windows
.\setup-github.ps1

# Linux/Mac
chmod +x setup-github.sh
./setup-github.sh
```

### Option 2: Manual Setup

```bash
# Create repo on GitHub (make it PRIVATE!)
# Then run:

git remote add origin https://github.com/YOUR_USERNAME/aetherflux.git
git branch -M main
git push -u origin main
```

---

## 📋 Next Development Tasks

### Priority 1: UI Components

1. Create `src/components/ui/` folder
2. Add shadcn/ui components:
   ```bash
   npx shadcn-ui@latest init
   npx shadcn-ui@latest add button
   npx shadcn-ui@latest add card
   npx shadcn-ui@latest add dialog
   ```

### Priority 2: Dashboard Page

1. Create `src/app/dashboard/page.tsx`
2. Add layout, navigation, content grid
3. Integrate recommendations store

### Priority 3: Media Player

1. Install video.js or use native HTML5
2. Integrate HLS.js for adaptive streaming
3. Add playback controls

---

## 🔐 Security Checklist

Before deploying:

- [ ] Repository is **PRIVATE** on GitHub
- [ ] `.env` files are in `.gitignore`
- [ ] No API keys committed
- [ ] Branch protection enabled
- [ ] Dependabot alerts enabled
- [ ] 2FA enabled on GitHub account

---

## 💡 Pro Tips

1. **Hot Reload Works**: Save any file and see instant changes
2. **TypeScript Errors**: Run `npm run type-check` to validate
3. **State Management**: Use Zustand stores (see `src/stores/`)
4. **Crypto Operations**: All in `src/lib/crypto.ts`
5. **Debug Tools**: Chrome DevTools → Application → IndexedDB

---

## 📞 Need Help?

1. Check **DEVELOPMENT.md** for detailed guides
2. Review **ARCHITECTURE.md** for system design
3. See **SECURITY.md** for protection setup
4. Read **GETTING_STARTED.md** for full overview

---

## ✨ Key Features You Built

✅ Zero-password authentication (Passkeys)  
✅ End-to-end encryption (AES-256-GCM)  
✅ Encrypted local storage (IndexedDB)  
✅ Three-tier caching system  
✅ Type-safe codebase (TypeScript)  
✅ Modern React with Next.js 15  
✅ State management (Zustand)  
✅ FastAPI backend ready  
✅ Comprehensive documentation  
✅ Git version control  

---

## 🎉 You're Ready!

Everything is set up and working. Now start building features!

```bash
# Start coding
npm run dev

# Watch for errors
npm run type-check

# Run linter
npm run lint
```

**Happy coding! 🚀**

---

*Last Updated: November 14, 2025*  
*Version: 0.1.0*
