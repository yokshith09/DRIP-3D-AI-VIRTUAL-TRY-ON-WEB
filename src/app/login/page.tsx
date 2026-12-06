'use client';

import { useState } from 'react';
import { ChevronLeft, ArrowRight, Loader2, Lock, Mail, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

// Sanitize redirect query param to prevent open redirect vulnerabilities
function getSafeRedirectPath(): string {
  if (typeof window === 'undefined') return '/';
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('redirect');
  if (!raw) return '/';

  const clean = raw.replace(/^[/\\]+/, '').trim();
  if (!clean || clean.includes('://') || clean.startsWith('//') || clean.includes('\\')) {
    return '/';
  }
  return `/${clean}`;
}

export default function Login() {
  const router = useRouter();
  const supabase = createClient();

  const [mode, setMode] = useState<'login' | 'register'>(() => {
    if (typeof window !== 'undefined') {
      const m = new URLSearchParams(window.location.search).get('mode');
      if (m === 'register') return 'register';
    }
    return 'login';
  });

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isRegistering = mode === 'register';

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setError(null);
    setSuccessMsg(null);
    setConfirmPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (isRegistering && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      if (isRegistering) {
        const { error: signUpErr } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
        });
        if (signUpErr) {
          setError(signUpErr.message || 'Unable to create account.');
          return;
        }
        setSuccessMsg('Account created! Signing you in...');
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (signInErr) {
          setError(signInErr.message || 'Invalid email or password.');
          return;
        }
        setSuccessMsg('Signed in successfully! Redirecting...');
      }

      router.push(getSafeRedirectPath());
      router.refresh();
    } catch {
      setError('Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-drip-white flex flex-col justify-center relative">
      <header className="absolute top-0 w-full h-14 z-40 flex items-center px-4">
        <Link href="/" className="p-2 -ml-2 text-drip-dark hover:text-drip-coral transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <Link
          href="/"
          className="absolute right-4 text-sm font-semibold text-drip-muted uppercase tracking-widest cursor-pointer hover:text-drip-dark transition-colors"
        >
          Skip (Guest)
        </Link>
      </header>

      <div className="hero-container !px-6 md:max-w-md mx-auto w-full pt-14 pb-20">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-display font-medium text-drip-dark tracking-wide">DRIP</h1>
          <p className="text-[10px] font-bold text-drip-muted uppercase tracking-[0.3em] mt-2">
            Secure Authentication
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 bg-gray-100 p-1 rounded-xl mb-6 border border-gray-200">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
              !isRegistering ? 'bg-black text-white shadow-sm' : 'text-gray-600 hover:text-black'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
              isRegistering ? 'bg-black text-white shadow-sm' : 'text-gray-600 hover:text-black'
            }`}
          >
            Create Account
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <h2 className="text-2xl font-display text-drip-dark mb-1">
              {isRegistering ? 'Create Your Account' : 'Welcome Back'}
            </h2>
            <p className="text-xs text-gray-500">
              {isRegistering
                ? 'Register to unlock Virtual Try-On, saved looks, and checkout.'
                : 'Sign in with your email and password to access your Vault.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-drip-muted uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="flex bg-white rounded-xl border border-gray-200 overflow-hidden focus-within:border-black transition-colors px-4 py-3.5 items-center">
                <Mail className="w-4 h-4 text-gray-400 mr-3 shrink-0" />
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  className="w-full text-sm focus:outline-none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-drip-muted uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="flex bg-white rounded-xl border border-gray-200 overflow-hidden focus-within:border-black transition-colors px-4 py-3.5 items-center">
                <Lock className="w-4 h-4 text-gray-400 mr-3 shrink-0" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegistering ? 'new-password' : 'current-password'}
                  placeholder="Minimum 6 characters"
                  className="w-full text-sm focus:outline-none"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-gray-400 hover:text-black ml-2"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isRegistering && (
              <div>
                <label className="block text-[10px] font-bold text-drip-muted uppercase tracking-wider mb-2">
                  Confirm Password
                </label>
                <div className="flex bg-white rounded-xl border border-gray-200 overflow-hidden focus-within:border-black transition-colors px-4 py-3.5 items-center">
                  <Lock className="w-4 h-4 text-gray-400 mr-3 shrink-0" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    className="w-full text-sm focus:outline-none"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-2">
                <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-xs text-red-600 font-medium">{error}</p>
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                <p className="text-xs text-emerald-700 font-medium">{successMsg}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 rounded-xl font-bold tracking-widest uppercase text-xs flex justify-center items-center transition-all bg-black text-white hover:bg-drip-coral shadow-md disabled:opacity-50 mt-2"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  {isRegistering ? 'Create Account' : 'Sign In Securely'}{' '}
                  <ArrowRight className="w-3.5 h-3.5 ml-2" />
                </>
              )}
            </button>
          </form>

          <p className="text-[11px] text-center text-gray-500 pt-2">
            {isRegistering ? 'Already have an account? ' : "Don't have an account yet? "}
            <button
              type="button"
              onClick={() => switchMode(isRegistering ? 'login' : 'register')}
              className="font-bold text-black underline hover:text-drip-coral"
            >
              {isRegistering ? 'Sign In' : 'Create one'}
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}
