'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/Components/Navbar';
import { authClient } from '@/lib/auth/client';
import { Mail, Lock, User, ArrowRight, KeyRound, Loader2, Eye, EyeOff } from 'lucide-react';

const getPasswordStrength = (pw) => {
  if (!pw) return { score: 0, label: '', color: 'bg-slate-200', text: 'text-slate-400' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-rose-500', text: 'text-rose-600' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500', text: 'text-amber-600' };
  if (score === 3) return { score: 3, label: 'Good', color: 'bg-blue-500', text: 'text-blue-600' };
  return { score: 4, label: 'Strong', color: 'bg-emerald-500', text: 'text-emerald-600' };
};

const PasswordStrengthBar = ({ password }) => {
  if (!password) return null;
  const { score, label, color, text } = getPasswordStrength(password);
  return (
    <div className="w-full space-y-1 pt-0.5 text-left">
      <div className="flex gap-1 h-1.5 w-full">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={`flex-1 rounded-full transition-all duration-300 ${
              score >= level ? color : 'bg-slate-200'
            }`}
          />
        ))}
      </div>
      <p className={`text-[11px] font-semibold ${text}`}>
        Password strength: {label}
      </p>
    </div>
  );
};

const GoogleIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

export default function AuthPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);

  // Sign In state
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Forgot Password state
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Sign Up state (Step 1: Name, Email, Password -> Step 2: 6-digit OTP)
  const [signUpStep, setSignUpStep] = useState(1);
  const [name, setName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [otp, setOtp] = useState('');

  // Password visibility toggles
  const [showSignUpPw, setShowSignUpPw] = useState(false);
  const [showSignInPw, setShowSignInPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);

  // UI feedback
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleGoogleAuth = async () => {
    setError('');
    setLoading(true);
    try {
      const { error: authError } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: '/dashboard',
      });
      if (authError) setError(authError.message || 'Google sign-in failed');
    } catch (err) {
      setError(err?.message || 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSendResetOtp = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const { error: otpError } = await authClient.emailOtp.sendVerificationOtp({
        email: forgotEmail,
        type: 'forget-password',
      });
      if (otpError) {
        setError(otpError.message || 'Could not send reset code');
      } else {
        setMessage(`Reset code sent to ${forgotEmail}`);
        setForgotStep(2);
      }
    } catch (err) {
      setError(err?.message || 'Could not send reset code');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const { error: resetError } = await authClient.emailOtp.resetPassword({
        email: forgotEmail,
        otp: forgotOtp,
        password: newPassword,
      });
      if (resetError) {
        setError(resetError.message || 'Could not reset password');
      } else {
        setMessage('Password reset successful! You can now sign in.');
        setForgotMode(false);
        setForgotStep(1);
        setSignInEmail(forgotEmail);
      }
    } catch (err) {
      setError(err?.message || 'Could not reset password');
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const { error: authError } = await authClient.signIn.email({
        email: signInEmail,
        password: signInPassword,
        callbackURL: '/dashboard',
      });
      if (authError) {
        setError(authError.message || 'Invalid email or password');
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      setError(err?.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const { error: signUpError } = await authClient.signUp.email({
        email: signUpEmail,
        password: signUpPassword,
        name,
      });
      if (signUpError) {
        setError(signUpError.message || 'Registration failed');
        setLoading(false);
        return;
      }

      const { error: otpError } = await authClient.emailOtp.sendVerificationOtp({
        email: signUpEmail,
        type: 'email-verification',
      });
      if (otpError) {
        setError(otpError.message || 'Account created, but could not send verification code.');
      } else {
        setMessage(`Verification code sent to ${signUpEmail}`);
        setSignUpStep(2);
      }
    } catch (err) {
      setError(err?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const { error: verifyError } = await authClient.emailOtp.verifyEmail({
        email: signUpEmail,
        otp,
      });
      if (verifyError) {
        setError(verifyError.message || 'Invalid verification code');
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      setError(err?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const { error: resendError } = await authClient.emailOtp.sendVerificationOtp({
        email: signUpEmail,
        type: 'email-verification',
      });
      if (resendError) {
        setError(resendError.message || 'Could not resend code');
      } else {
        setMessage(`New verification code sent to ${signUpEmail}.`);
      }
    } catch (err) {
      setError(err?.message || 'Could not resend code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="relative w-full max-w-[820px] min-h-[540px] bg-white rounded-3xl shadow-2xl shadow-slate-200/80 border border-slate-200/80 overflow-hidden">
          {/* Sign Up Form */}
          <div
            className={`absolute top-0 left-0 w-full md:w-1/2 h-full transition-all duration-600 ease-in-out flex items-center justify-center p-8 sm:p-10 bg-white ${
              isSignUp
                ? 'md:translate-x-full opacity-100 z-20 pointer-events-auto'
                : 'opacity-0 z-10 pointer-events-none'
            }`}
          >
            <form
              onSubmit={signUpStep === 1 ? handleSignUp : handleVerifyOtp}
              className="w-full max-w-xs flex flex-col items-center text-center space-y-3.5"
            >
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Create Account
              </h1>

              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
              >
                <GoogleIcon />
                <span>Continue with Google</span>
              </button>

              <div className="w-full flex items-center gap-3 text-xs text-slate-400">
                <span className="flex-1 h-px bg-slate-200" />
                <span>or use your email</span>
                <span className="flex-1 h-px bg-slate-200" />
              </div>

              {error && isSignUp && (
                <p className="w-full text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}
              {message && isSignUp && (
                <p className="w-full text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  {message}
                </p>
              )}

              {signUpStep === 1 ? (
                <div className="w-full space-y-3">
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white border border-transparent focus:border-blue-500 transition-all"
                    />
                  </div>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={signUpEmail}
                      onChange={(e) => setSignUpEmail(e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white border border-transparent focus:border-blue-500 transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showSignUpPw ? 'text' : 'password'}
                        placeholder="Create Password (min 8 chars)"
                        value={signUpPassword}
                        onChange={(e) => setSignUpPassword(e.target.value)}
                        required
                        minLength={8}
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-100 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white border border-transparent focus:border-blue-500 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignUpPw(!showSignUpPw)}
                        aria-label="Toggle password visibility"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showSignUpPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <PasswordStrengthBar password={signUpPassword} />
                  </div>
                </div>
              ) : (
                <div className="w-full space-y-3">
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="6-digit Verification Code"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white border border-transparent focus:border-blue-500 transition-all"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={loading}
                    className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                  >
                    Resend verification code
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 active:scale-[0.98] transition-all shadow-md cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{signUpStep === 1 ? 'Sign Up' : 'Verify Code'}</span>
              </button>

              <p className="md:hidden text-xs text-slate-500 pt-1">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setIsSignUp(false);
                  }}
                  className="text-blue-600 font-semibold cursor-pointer"
                >
                  Sign In
                </button>
              </p>
            </form>
          </div>

          {/* Sign In / Forgot Password Form */}
          <div
            className={`absolute top-0 left-0 w-full md:w-1/2 h-full transition-all duration-600 ease-in-out flex items-center justify-center p-8 sm:p-10 bg-white ${
              isSignUp
                ? 'md:translate-x-full opacity-0 z-10 pointer-events-none'
                : 'opacity-100 z-20 pointer-events-auto'
            }`}
          >
            {forgotMode ? (
              <form
                onSubmit={forgotStep === 1 ? handleSendResetOtp : handleResetPassword}
                className="w-full max-w-xs flex flex-col items-center text-center space-y-4"
              >
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  Reset Password
                </h1>
                <p className="text-xs text-slate-500">
                  {forgotStep === 1
                    ? 'Enter your email to receive a 6-digit reset code.'
                    : 'Enter the code sent to your email and your new password.'}
                </p>

                {error && !isSignUp && (
                  <p className="w-full text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}
                {message && !isSignUp && (
                  <p className="w-full text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    {message}
                  </p>
                )}

                {forgotStep === 1 ? (
                  <div className="w-full relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white border border-transparent focus:border-blue-500 transition-all"
                    />
                  </div>
                ) : (
                  <div className="w-full space-y-3">
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="6-digit Reset Code"
                        value={forgotOtp}
                        onChange={(e) => setForgotOtp(e.target.value)}
                        required
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white border border-transparent focus:border-blue-500 transition-all"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type={showNewPw ? 'text' : 'password'}
                          placeholder="New Password (min 8 chars)"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                          minLength={8}
                          className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-100 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white border border-transparent focus:border-blue-500 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPw(!showNewPw)}
                          aria-label="Toggle password visibility"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      <PasswordStrengthBar password={newPassword} />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 active:scale-[0.98] transition-all shadow-md cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {forgotStep === 1 ? 'Send Reset Code' : 'Reset Password'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMessage('');
                    setForgotMode(false);
                    setForgotStep(1);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-blue-600 cursor-pointer"
                >
                  Back to Sign In
                </button>
              </form>
            ) : (
            <form
              onSubmit={handleSignIn}
              className="w-full max-w-xs flex flex-col items-center text-center space-y-4"
            >
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Sign In
              </h1>

              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
              >
                <GoogleIcon />
                <span>Continue with Google</span>
              </button>

              <div className="w-full flex items-center gap-3 text-xs text-slate-400">
                <span className="flex-1 h-px bg-slate-200" />
                <span>or use your account</span>
                <span className="flex-1 h-px bg-slate-200" />
              </div>

              {error && !isSignUp && (
                <p className="w-full text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <div className="w-full space-y-3">
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={signInEmail}
                    onChange={(e) => setSignInEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white border border-transparent focus:border-blue-500 transition-all"
                  />
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showSignInPw ? 'text' : 'password'}
                    placeholder="Password"
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-100 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white border border-transparent focus:border-blue-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignInPw(!showSignInPw)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showSignInPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="w-full text-right">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMessage('');
                    setForgotMode(true);
                    setForgotStep(1);
                  }}
                  className="text-xs font-medium text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
                >
                  Forgot your password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 active:scale-[0.98] transition-all shadow-md cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Sign In</span>
              </button>

              <p className="md:hidden text-xs text-slate-500 pt-1">
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setIsSignUp(true);
                  }}
                  className="text-blue-600 font-semibold cursor-pointer"
                >
                  Sign Up
                </button>
              </p>
            </form>
            )}
          </div>

          {/* Sliding Gradient Overlay (Desktop) */}
          <div
            className={`hidden md:block absolute top-0 left-1/2 w-1/2 h-full overflow-hidden transition-transform duration-600 ease-in-out z-30 ${
              isSignUp ? '-translate-x-full' : ''
            }`}
          >
            <div
              className={`relative -left-full h-full w-[200%] bg-teal-500  text-white transition-transform duration-600 ease-in-out ${
                isSignUp ? 'translate-x-1/2' : 'translate-x-0'
              }`}
            >
              {/* Overlay Left (Shown when Sign Up is active) */}
              <div
                className={`absolute top-0 left-0 w-1/2 h-full flex flex-col items-center justify-center px-10 text-center transition-transform duration-600 ease-in-out ${
                  isSignUp ? 'translate-x-0' : '-translate-x-[20%]'
                }`}
              >
                <img
                  src="/logo.png"
                  alt="TeleCloud Logo"
                  className="w- h-25"
                />
                <h2 className="text-3xl font-extrabold tracking-tight">
                  Welcome Back!
                </h2>
                <p className="mt-3 text-sm text-blue-100 leading-relaxed">
                  To keep connected with your Google Drive workspace, please
                  sign in with your account.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setIsSignUp(false);
                  }}
                  className="mt-7 inline-flex items-center gap-2 px-8 py-2.5 rounded-full border text-xs font-bold uppercase tracking-wider text-black bg-white hover:bg-yellow-500 transition-all cursor-pointer"
                >
                  <span>Sign In</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Overlay Right (Shown when Sign In is active) */}
              <div
                className={`absolute top-0 right-0 w-1/2 h-full flex flex-col items-center justify-center px-10 text-center transition-transform duration-600 ease-in-out ${
                  isSignUp ? 'translate-x-[20%]' : 'translate-x-0'
                }`}
              >
                <img
                  src="/logo.png"
                  alt="TeleCloud Logo"
                  className="w- h-25"
                />
                <h2 className="text-3xl font-extrabold tracking-tight">
                  Hello, Friend!
                </h2>
                <p className="mt-3 text-sm text-white leading-relaxed">
                  Enter your details and connect your Google Drive to start
                  managing files seamlessly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setIsSignUp(true);
                  }}
                  className="mt-7 inline-flex items-center gap-2 px-8 py-2.5 rounded-full border text-xs font-bold uppercase tracking-wider text-black bg-white hover:bg-yellow-500 transition-all cursor-pointer"
                >
                  <span>Sign Up</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
