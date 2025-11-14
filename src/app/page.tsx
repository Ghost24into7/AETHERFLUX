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
    <main className="min-h-screen bg-gradient-to-br from-black via-purple-950 to-black flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-7xl font-bold mb-6 gradient-text animate-pulse-glow">
            AETHERFLUX
          </h1>
          <p className="text-2xl text-gray-300 mb-4">
            Your media doesn't just play. <br />
            <span className="text-purple-400 font-semibold">
              It lives. It learns. It becomes you — forever.
            </span>
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto">
            A living media organism — adaptive, private, eternal, and deeply personal.
            Experience entertainment that remembers, feels, and grows with you.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="glass p-6 rounded-xl hover:bg-white/20 transition-all">
            <div className="text-4xl mb-3">🔐</div>
            <h3 className="text-lg font-bold text-white mb-2">Zero Trust</h3>
            <p className="text-sm text-gray-300">
              Biometric-only authentication. No passwords. No breaches.
            </p>
          </div>
          
          <div className="glass p-6 rounded-xl hover:bg-white/20 transition-all">
            <div className="text-4xl mb-3">🧠</div>
            <h3 className="text-lg font-bold text-white mb-2">Local AI</h3>
            <p className="text-sm text-gray-300">
              All ML processing on your device. Private. Fast. Offline-capable.
            </p>
          </div>
          
          <div className="glass p-6 rounded-xl hover:bg-white/20 transition-all">
            <div className="text-4xl mb-3">♾️</div>
            <h3 className="text-lg font-bold text-white mb-2">Forever Yours</h3>
            <p className="text-sm text-gray-300">
              Your data lives with you. Export anytime. Own your digital soul.
            </p>
          </div>
        </div>

        {/* Auth Buttons */}
        <div className="glass p-8 rounded-2xl max-w-md mx-auto">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Begin Your Journey
          </h2>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <button
              onClick={handleRegister}
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white font-bold py-4 px-6 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Create Soul'}
            </button>

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full glass text-white font-semibold py-4 px-6 rounded-lg hover:bg-white/20 transition-all disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Return to Soul'}
            </button>
          </div>

          <p className="text-xs text-gray-400 text-center mt-6">
            🔒 Secured with biometric passkeys. <br />
            Zero passwords. Zero server storage of your data.
          </p>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-500 text-sm">
          <p>Built for the future of media</p>
        </div>
      </div>
    </main>
  );
}
