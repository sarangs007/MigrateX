import React, { useState } from 'react';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  Mail,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import { authenticate, type AuthResponse, type User } from '../lib/api';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onAuthenticated: (user: User, token: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  onClose,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [registrationResult, setRegistrationResult] = useState<AuthResponse | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const result = await authenticate(mode, {
        ...(mode === 'register' ? { name } : {}),
        email,
        password,
      });
      if (mode === 'register') {
        setRegistrationResult(result);
      } else {
        onAuthenticated(result.user, result.token);
        onClose();
      }
    } catch (requestError) {
      setError(
        requestError instanceof TypeError
          ? 'Unable to reach the MigrateX API. Make sure the backend is running.'
          : requestError instanceof Error
            ? requestError.message
            : 'Authentication failed. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setError('');
    setShowPassword(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#010807] p-4 backdrop-blur-md sm:p-8"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(0,91,63,0.28),transparent_58%),radial-gradient(ellipse_at_50%_100%,rgba(0,255,170,0.1),transparent_40%)]" />
        <svg
          viewBox="0 0 800 800"
          fill="none"
          className="signup-hud-sway absolute left-1/2 top-1/2 w-[min(92vw,48rem)] -translate-x-1/2 -translate-y-1/2"
        >
          <defs>
            <filter id="signup-hud-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <circle cx="400" cy="400" r="372" stroke="#159B70" strokeOpacity=".22" />
          <circle cx="400" cy="400" r="359" stroke="#0B6A50" strokeOpacity=".35" />
          <circle cx="400" cy="400" r="348" stroke="#20A77B" strokeOpacity=".45" strokeDasharray="1 9" />
          <g stroke="#48DDA8" strokeOpacity=".42">
            {Array.from({ length: 120 }, (_, index) => {
              const isMajorTick = index % 10 === 0;
              return (
                <line
                  key={index}
                  x1="400"
                  y1={isMajorTick ? '43' : '52'}
                  x2="400"
                  y2="62"
                  strokeWidth={isMajorTick ? '2' : '1'}
                  opacity={isMajorTick ? '.9' : '.55'}
                  transform={`rotate(${index * 3} 400 400)`}
                />
              );
            })}
          </g>
          <circle
            cx="400"
            cy="400"
            r="326"
            stroke="#24C98B"
            strokeOpacity=".2"
            strokeWidth="14"
            strokeDasharray="250 50 110 460 180 80 300 620"
            transform="rotate(-92 400 400)"
          />
          <circle
            cx="400"
            cy="400"
            r="326"
            stroke="#62F5B1"
            strokeWidth="8"
            strokeDasharray="250 50 110 460 180 80 300 620"
            strokeLinecap="butt"
            filter="url(#signup-hud-glow)"
            transform="rotate(-92 400 400)"
          />
          <circle
            cx="400"
            cy="400"
            r="308"
            stroke="#24C98B"
            strokeOpacity=".3"
            strokeDasharray="1 7"
          />
          <circle
            cx="400"
            cy="400"
            r="290"
            stroke="#27C991"
            strokeOpacity=".32"
            strokeDasharray="520 55 170 85 270 785"
            transform="rotate(-34 400 400)"
          />
          <circle
            cx="400"
            cy="400"
            r="272"
            stroke="#147C5D"
            strokeOpacity=".35"
          />
          <circle
            cx="400"
            cy="400"
            r="253"
            stroke="#2CCB95"
            strokeOpacity=".22"
            strokeDasharray="1 10"
          />
        </svg>
        <div className="absolute left-1/2 top-1/2 h-24 w-[min(100vw,64rem)] -translate-x-1/2 -translate-y-1/2 -rotate-[18deg] rounded-[50%] border border-[#62F5B1]/35 shadow-[0_0_18px_rgba(98,245,177,0.14)]" />
        <div className="absolute left-1/2 top-1/2 h-14 w-[min(80vw,48rem)] -translate-x-1/2 -translate-y-1/2 rotate-[12deg] rounded-[50%] border border-[#24C98B]/20" />
        <div className="absolute left-[18%] top-[35%] h-2 w-2 rounded-full bg-[#62F5B1] shadow-[0_0_16px_5px_rgba(98,245,177,0.55)]" />
        <div className="absolute right-[17%] top-[28%] h-2 w-2 rounded-full bg-[#62F5B1] shadow-[0_0_16px_5px_rgba(98,245,177,0.55)]" />
        <div className="absolute bottom-[18%] left-[24%] h-2 w-2 rounded-full bg-[#24C98B] shadow-[0_0_16px_5px_rgba(36,201,139,0.55)]" />
        <Box className="absolute left-[17%] top-[27%] h-7 w-7 text-[#62F5B1]/75 drop-shadow-[0_0_12px_rgba(98,245,177,0.75)]" />
        <Box className="absolute right-[18%] bottom-[27%] h-8 w-8 text-[#62F5B1]/70 drop-shadow-[0_0_12px_rgba(98,245,177,0.75)]" />
      </div>

      <div className="relative flex min-h-full items-center justify-center">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-title"
          className="relative z-10 my-4 w-full max-w-lg overflow-hidden rounded-[2rem] border border-[#62F5B1]/50 bg-[linear-gradient(145deg,rgba(5,35,27,0.97),rgba(2,15,12,0.98)_65%)] p-6 shadow-[0_0_50px_rgba(98,245,177,0.14),0_25px_80px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-2xl sm:p-10"
        >
          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#8AFFD2] to-transparent shadow-[0_0_14px_2px_rgba(98,245,177,0.6)]" />
          <div className="absolute -left-20 -top-24 h-52 w-52 rounded-full bg-[#24C98B]/10 blur-3xl" />

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="absolute right-5 top-5 z-10 rounded-xl border border-[#62F5B1]/30 bg-[#020B0A]/50 p-2 text-[#A9B8B5] transition hover:border-[#62F5B1]/70 hover:text-white disabled:opacity-50 sm:right-6 sm:top-6"
          >
            <X className="h-5 w-5" />
          </button>

          {registrationResult ? (
            <div className="relative py-6 text-center sm:py-8">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#62F5B1]/70 bg-[#020B0A]/80 text-[#62F5B1] shadow-[0_0_30px_rgba(98,245,177,0.3)]">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[#62F5B1]">
                Account created
              </p>
              <h2 id="auth-title" className="text-2xl font-bold text-white sm:text-3xl">
                Welcome to MigrateX, {registrationResult.user.name}!
              </h2>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#A9B8B5]">
                Your account is ready. Continue to your dashboard to upload a Selenium project.
              </p>
              <button
                type="button"
                onClick={() => {
                  onAuthenticated(registrationResult.user, registrationResult.token);
                  onClose();
                }}
                className="neon-button mt-8 flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-bold"
              >
                Continue to Dashboard
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="relative">
              <div className="mb-8 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#62F5B1]/50 bg-[#020B0A]/75 text-[#62F5B1] shadow-[0_0_18px_rgba(98,245,177,0.18)]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <span className="text-xl font-bold tracking-tight text-white">
                  Migrate<span className="text-[#62F5B1]">X</span>
                </span>
              </div>

              <div className="mb-7">
                <h2
                  id="auth-title"
                  className="text-4xl font-black tracking-tight text-white sm:text-[2.75rem]"
                >
                  {mode === 'login' ? (
                    <>Sign <span className="text-[#62F5B1]">In</span></>
                  ) : (
                    <>Sign <span className="text-[#62F5B1]">Up</span></>
                  )}
                </h2>
                <p className="mt-2 text-sm text-[#A9B8B5]">
                  {mode === 'login'
                    ? 'Access your projects and reports.'
                    : 'Create an account to explore your Selenium projects.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                  <div className="relative">
                    <label htmlFor="auth-name" className="sr-only">
                      Full Name
                    </label>
                    <UserIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#A9B8B5]" />
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      required
                      minLength={2}
                      maxLength={100}
                      placeholder="Full name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className="w-full rounded-2xl border border-[#62F5B1]/35 bg-[#020B0A]/65 py-4 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-[#A9B8B5]/75 hover:border-[#62F5B1]/60 focus:border-[#62F5B1] focus:ring-2 focus:ring-[#62F5B1]/15"
                    />
                  </div>
                )}

                <div className="relative">
                  <label htmlFor="auth-email" className="sr-only">
                    Email
                  </label>
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#A9B8B5]" />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    placeholder="Email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="w-full rounded-2xl border border-[#62F5B1]/45 bg-[#020B0A]/65 py-4 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-[#A9B8B5]/75 hover:border-[#62F5B1]/70 focus:border-[#62F5B1] focus:ring-2 focus:ring-[#62F5B1]/15"
                  />
                </div>

                <div className="relative">
                  <label htmlFor="auth-password" className="sr-only">
                    Password
                  </label>
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#A9B8B5]" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    required
                    minLength={mode === 'register' ? 8 : undefined}
                    maxLength={72}
                    placeholder={mode === 'register' ? 'Password (at least 8 characters)' : 'Password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full rounded-2xl border border-[#62F5B1]/35 bg-[#020B0A]/65 py-4 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-[#A9B8B5]/75 hover:border-[#62F5B1]/60 focus:border-[#62F5B1] focus:ring-2 focus:ring-[#62F5B1]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A9B8B5] transition hover:text-[#62F5B1]"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-400/30 bg-red-950/45 px-4 py-3 text-sm text-red-200"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="neon-button mt-2 flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-bold disabled:cursor-wait disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <LoaderCircle className="h-5 w-5 animate-spin" />
                      <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{mode === 'login' ? 'Sign In' : 'Sign Up'}</span>
                      <ArrowRight className="h-5 w-5" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-7 text-center text-sm text-[#D4DEDB]">
                {mode === 'login' ? (
                  <span>
                    Don&apos;t have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('register')}
                      className="font-semibold text-[#62F5B1] hover:underline"
                    >
                      Sign Up
                    </button>
                  </span>
                ) : (
                  <span>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-semibold text-[#62F5B1] hover:underline"
                    >
                      Sign In
                    </button>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
