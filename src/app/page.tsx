'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { aetherPass } from '@/lib/auth';

export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    // Check WebAuthn support
    if (!aetherPass.isSupported()) {
      setIsSupported(false);
      setLoading(false);
      return;
    }

    // Check if user is already authenticated
    const userId = localStorage.getItem('aether_user_id');
    if (userId) {
      router.push('/dashboard');
    } else {
      setLoading(false);
    }
  }, [router]);

  const handleRegister = async () => {
    setLoading(true);
    setError('');
    
    try {
      await aetherPass.register();
      router.push('/onboarding');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    
    try {
      await aetherPass.authenticate();
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
      setLoading(false);
    }
  };

  const handleDemoMode = () => {
    // Set demo mode flag
    localStorage.setItem('aether_demo_mode', 'true');
    router.push('/dashboard');
  };

  if (!isSupported) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-black via-purple-950 to-black flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-red-400 mb-4">
              Device Not Supported
            </h2>
            <p className="text-gray-300">
              Your device doesn't support passkey authentication. Please use a modern browser
              with WebAuthn support (Chrome, Safari, Edge, or Firefox).
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950 to-gray-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="max-w-6xl w-full relative z-10">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-block mb-6">
            <h1 className="text-8xl font-black mb-2 gradient-text tracking-tight">
              AETHERFLUX
            </h1>
            <div className="h-1 w-full bg-gradient-to-r from-transparent via-purple-500 to-transparent"></div>
          </div>
          <p className="text-3xl text-gray-200 mb-6 font-light">
            Your media doesn't just <span className="font-bold text-white">play</span>
          </p>
          <p className="text-2xl text-purple-300 mb-8 font-medium">
            It lives. It learns. It becomes you.
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg leading-relaxed">
            Experience entertainment that remembers your mood, adapts to your taste,
            and evolves with you — forever private, forever yours.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <div className="glass p-8 rounded-2xl hover-lift cursor-pointer group">
            <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">🔐</div>
            <h3 className="text-xl font-bold text-white mb-3">Zero Trust</h3>
            <p className="text-gray-300 leading-relaxed">
              Biometric-only authentication. No passwords. No breaches. Pure security.
            </p>
          </div>
          
          <div className="glass p-8 rounded-2xl hover-lift cursor-pointer group">
            <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">🧠</div>
            <h3 className="text-xl font-bold text-white mb-3">Local AI</h3>
            <p className="text-gray-300 leading-relaxed">
              All ML processing on your device. Private. Fast. Works offline.
            </p>
          </div>
          
          <div className="glass p-8 rounded-2xl hover-lift cursor-pointer group">
            <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">♾️</div>
            <h3 className="text-xl font-bold text-white mb-3">Forever Yours</h3>
            <p className="text-gray-300 leading-relaxed">
              Your data lives with you. Export anytime. Own your digital soul.
            </p>
          </div>
        </div>

        {/* Auth Buttons */}
        <div className="glass p-10 rounded-3xl max-w-lg mx-auto neon-glow">
          <h2 className="text-3xl font-bold text-white mb-8 text-center">
            Begin Your Journey
          </h2>

          {error && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 mb-6 backdrop-blur-sm">
              <p className="text-red-300 text-sm font-medium">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <button
              onClick={handleRegister}
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 via-pink-500 to-blue-500 text-white font-bold py-5 px-8 rounded-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating...
                </span>
              ) : (
                '✨ Create Soul with Passkey'
              )}
            </button>

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full glass text-white font-semibold py-5 px-8 rounded-xl hover:bg-white/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-lg border-2 border-white/20 hover:border-purple-500/50"
            >
              {loading ? 'Authenticating...' : '🔑 Return to Soul'}
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-gray-900/50 text-gray-400 backdrop-blur-sm rounded-full">
                  or explore first
                </span>
              </div>
            </div>

            <button
              onClick={handleDemoMode}
              className="w-full bg-gray-800/50 text-gray-300 font-medium py-4 px-8 rounded-xl hover:bg-gray-700/50 transition-all border border-gray-700 hover:border-gray-600 text-base"
            >
              🎭 Try Demo Mode (No Account)
            </button>
          </div>

          <div className="mt-8 p-4 bg-purple-500/10 rounded-xl border border-purple-500/20">
            <p className="text-xs text-gray-300 text-center leading-relaxed">
              🔒 <span className="font-semibold">100% Private</span> • Biometric passkeys only
              <br />
              Zero passwords • Zero server access to your data
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-16 text-gray-500">
          <p className="text-sm">Built with ❤️ for the future of media</p>
        </div>
      </div>
    </main>
  );
}
