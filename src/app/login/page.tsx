'use client';

import { useState } from 'react';
import { ChevronLeft, ArrowRight, Loader2, Lock, Mail, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

// Sanitize redirect query param to prevent open redirect vulnerabilities
function getSafeRedirectPath(): string {
  if (typeof window === 'undefined') return '/';
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('redirect');
  if (!raw) return '/';

  // Strip leading slashes, backslashes, and verify it's a safe internal route
  const clean = raw.replace(/^[/\\]+/, '').trim();
  if (!clean || clean.includes('://') || clean.startsWith('//') || clean.includes('\\')) {
    return '/';
  }
  return `/${clean}`;
}

export default function Login() {
  const router = useRouter();
  const supabase = createClient();
  
  // LOGIN WIZARD STEPS
  const [step, setStep] = useState<'CREDENTIALS' | 'OTP'>('CREDENTIALS');
  
  // FORM STATES
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '', '', '']); // Supports both 8-digit and 6-digit Supabase OTPs
  const [isRegistering, setIsRegistering] = useState(false);
  
  // UI STATES
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [isForgotPassword, setIsForgotPassword] = useState(false);

  const formatNetworkAuthError = (err: any, fallback: string) => {
    const msg = String(err?.message || '');
    if (
      err?.name === 'AuthRetryableFetchError' ||
      msg.toLowerCase().includes('failed to fetch') ||
      msg.toLowerCase().includes('network')
    ) {
      return 'Unable to reach the authentication server. Please verify your network and NEXT_PUBLIC_SUPABASE_URL configuration.';
    }
    return msg || fallback;
  };

  // 1. STANDARD PASSWORD LOGIN
  const handlePasswordAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);
    
    // SECURITY: Artificial delay to mitigate timing attacks / simple brute forcing
    await new Promise(res => setTimeout(res, 800));

    try {
      if (isForgotPassword) {
        // Handle Password Reset
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/profile/security`,
        });
        if (error) throw error;
        setSuccessMsg('Password reset link sent to your email.');
      } else if (isRegistering) {
        // Handle Signup
        if (!password) {
           setError("Password is required.");
           setIsLoading(false);
           return;
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;

        if (!data.session) {
          setSuccessMsg('Account created! Check your email for the verification code or confirmation link.');
          setStep('OTP');
          return;
        }

        setSuccessMsg('Account created successfully! Logging you in...');
        router.push(getSafeRedirectPath());
        router.refresh();
      } else {
        if (!password) {
           setError("Password is required.");
           setIsLoading(false);
           return;
        }
        // Handle Login
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        
        router.push(getSafeRedirectPath());
        router.refresh();
      }
    } catch (err: any) {
      console.error('[AUTH ERROR]', err);
      if (isRegistering) {
        // Show real errors during registration so users know what to fix
        setError(formatNetworkAuthError(err, 'Registration failed. Please try again.'));
      } else if (isForgotPassword) {
        setError(formatNetworkAuthError(err, 'Failed to send reset link.'));
      } else {
        // SECURITY: Generic error message (OWASP Best Practice) for logins unless network unreachable
        const netMsg = formatNetworkAuthError(err, '');
        setError(netMsg.startsWith('Unable to reach') ? netMsg : 'Invalid login credentials or account does not exist.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // 2. FALLBACK OTP LOGIN
  const handleSendOtp = async () => {
    if (!email) return;
    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);
    
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true }
      });
      if (error) throw error;
      setStep('OTP');
    } catch (err: any) {
      console.error('[OTP ERROR]', err);
      setError(formatNetworkAuthError(err, 'Failed to process request. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const token = otp.join('').trim();
    if (token.length < 6) {
      setError('Please enter the full verification code.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const { error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: isRegistering ? 'signup' : 'email'
      });
      
      if (error) throw error;
      
      router.push(getSafeRedirectPath());
      router.refresh();
    } catch (err: any) {
      console.error('[OTP VERIFY ERROR]', err);
      setError(err.message || 'Invalid verification code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/[^a-zA-Z0-9]/g, '');
    const newOtp = [...otp];
    newOtp[index] = clean.slice(-1);
    setOtp(newOtp);
    
    if (clean && index < 7) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').trim().replace(/[^a-zA-Z0-9]/g, '');
    if (!pasted) return;

    const newOtp = [...otp];
    for (let i = 0; i < 8; i++) {
      newOtp[i] = pasted[i] || '';
    }
    setOtp(newOtp);

    const focusIdx = Math.min(pasted.length, 7);
    document.getElementById(`otp-${focusIdx}`)?.focus();
  };

  return (
    <main className="min-h-screen bg-drip-white flex flex-col justify-center relative">
      <header className="absolute top-0 w-full h-14 z-40 flex items-center px-4">
        <Link href="/" className="p-2 -ml-2 text-drip-dark hover:text-drip-coral transition-colors"><ChevronLeft className="w-6 h-6" /></Link>
        <Link href="/" className="absolute right-4 text-sm font-semibold text-drip-muted uppercase tracking-widest cursor-pointer hover:text-drip-dark transition-colors">Skip (Guest)</Link>
      </header>

      <div className="hero-container !px-6 md:max-w-md mx-auto w-full pt-14 pb-20">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-display font-medium text-drip-dark tracking-wide">DRIP</h1>
          <p className="text-[10px] font-bold text-drip-muted uppercase tracking-[0.3em] mt-2">Secure Authentication</p>
        </div>

        {step === 'CREDENTIALS' ? (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-display text-drip-dark mb-1">
                {isForgotPassword ? 'Reset Password' : (isRegistering ? 'Create Account' : 'Welcome Back')}
              </h2>
              <p className="text-xs text-gray-500">
                {isForgotPassword ? 'Enter your email to receive a reset link.' : (isRegistering ? 'Register to access the Virtual Try-On and save styles.' : 'Sign in to access your secure Vault.')}
              </p>
            </div>

            <form onSubmit={handlePasswordAuth} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-drip-muted uppercase tracking-wider mb-2">Email Address</label>
                <div className="flex bg-white rounded-xl border border-gray-200 overflow-hidden focus-within:border-black transition-colors px-4 py-3.5 items-center">
                  <Mail className="w-4 h-4 text-gray-400 mr-3" />
                  <input 
                    type="email" 
                    placeholder="name@example.com"
                    className="w-full text-sm focus:outline-none"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              {!isForgotPassword && (
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="block text-[10px] font-bold text-drip-muted uppercase tracking-wider">Password</label>
                    <button type="button" onClick={() => {setError(null); setSuccessMsg(null); setIsForgotPassword(true); setIsRegistering(false);}} className="text-[10px] font-bold text-drip-coral hover:text-black uppercase tracking-wider">Forgot?</button>
                  </div>
                  <div className="flex bg-white rounded-xl border border-gray-200 overflow-hidden focus-within:border-black transition-colors px-4 py-3.5 items-center">
                    <Lock className="w-4 h-4 text-gray-400 mr-3" />
                    <input 
                      type="password" 
                      placeholder="••••••••"
                      className="w-full text-sm focus:outline-none"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required={!isForgotPassword}
                      minLength={6}
                    />
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-xs font-medium flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              {successMsg && (
                <div className="bg-green-50 border border-green-100 text-green-700 px-4 py-3 rounded-xl text-xs font-medium">
                  {successMsg}
                </div>
              )}

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full py-4 rounded-xl font-bold tracking-widest uppercase text-xs flex justify-center items-center transition-all bg-black text-white hover:bg-drip-coral shadow-md disabled:opacity-50 mt-2"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>{isForgotPassword ? 'Send Reset Link' : (isRegistering ? 'Register Securely' : 'Sign In Securely')} <ArrowRight className="w-3.5 h-3.5 ml-2" /></>}
              </button>
            </form>

            <div className="flex items-center justify-between text-xs font-semibold px-1">
              <button 
                type="button" 
                onClick={() => {
                   setError(null);
                   setSuccessMsg(null);
                   if (isForgotPassword) {
                      setIsForgotPassword(false);
                      setIsRegistering(false);
                   } else {
                      setIsRegistering(!isRegistering);
                   }
                }}
                className="text-drip-muted hover:text-black transition-colors"
              >
                {isForgotPassword ? 'Back to Login' : (isRegistering ? 'Already have an account?' : 'Need an account?')}
              </button>
              {!isForgotPassword && (
                <button 
                  type="button" 
                  onClick={handleSendOtp}
                  disabled={!email || isLoading}
                  className={`transition-colors ${email ? 'text-drip-coral hover:text-black' : 'text-gray-300 cursor-not-allowed'}`}
                >
                  Login via OTP
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in duration-300">
            <h2 className="text-2xl font-display text-drip-dark mb-2">Verify Security Code</h2>
            <p className="text-xs text-drip-muted mb-6 leading-relaxed">
              Enter the verification code sent to <span className="font-bold text-black">{email}</span>
              <button onClick={() => setStep('CREDENTIALS')} className="text-drip-coral font-bold underline ml-2">Change Email</button>
            </p>
            
            <div className="grid grid-cols-8 gap-1.5 sm:gap-2">
              {otp.map((digit, idx) => (
                <input 
                  key={idx}
                  id={`otp-${idx}`}
                  type="text" 
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  onPaste={handleOtpPaste}
                  className="w-full h-11 sm:h-12 text-center text-base sm:text-lg font-bold bg-white rounded-xl border border-gray-200 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all"
                />
              ))}
            </div>

            {successMsg && <p className="text-xs text-emerald-700 font-medium text-center">{successMsg}</p>}
            {error && <p className="text-xs text-red-500 font-medium text-center">{error}</p>}

            <button 
              onClick={handleVerifyOtp}
              disabled={otp.join('').trim().length < 6 || isLoading}
              className="w-full bg-black text-white py-4 rounded-xl font-bold tracking-widest uppercase text-xs mt-4 hover:bg-drip-coral transition-all disabled:opacity-50 flex justify-center items-center shadow-md"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify & Sign In'}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
