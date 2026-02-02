import React, { useState, useEffect } from 'react';
import { Wallet, Mail, Lock, User, Eye, EyeOff, ArrowRight, Clock } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister?: (email: string, password: string, name: string) => Promise<void>;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onRegister }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [rateLimitedUntil, setRateLimitedUntil] = useState<number | null>(null);
  const [countdown, setCountdown] = useState<number>(0);

  // Countdown timer for rate limiting
  useEffect(() => {
    if (!rateLimitedUntil) return;

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((rateLimitedUntil - Date.now()) / 1000));
      setCountdown(remaining);

      if (remaining <= 0) {
        setRateLimitedUntil(null);
        setError('');
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [rateLimitedUntil]);

  const isRateLimited = rateLimitedUntil !== null && Date.now() < rateLimitedUntil;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('이메일과 비밀번호를 입력해주세요.');
      return;
    }

    if (!isLoginMode) {
      if (!name.trim()) {
        setError('이름을 입력해주세요.');
        return;
      }
      if (name.trim().length < 2) {
        setError('이름은 2자 이상이어야 합니다.');
        return;
      }
      if (password !== confirmPassword) {
        setError('비밀번호가 일치하지 않습니다.');
        return;
      }
      if (password.length < 8) {
        setError('비밀번호는 8자 이상이어야 합니다.');
        return;
      }
      if (!/[a-z]/.test(password)) {
        setError('비밀번호에 소문자가 포함되어야 합니다.');
        return;
      }
      if (!/[A-Z]/.test(password)) {
        setError('비밀번호에 대문자가 포함되어야 합니다.');
        return;
      }
      if (!/[0-9]/.test(password)) {
        setError('비밀번호에 숫자가 포함되어야 합니다.');
        return;
      }
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        setError('비밀번호에 특수문자(!@#$%^&* 등)가 포함되어야 합니다.');
        return;
      }
    }

    setIsLoading(true);
    try {
      if (isLoginMode) {
        await onLogin(email, password);
      } else if (onRegister) {
        await onRegister(email, password, name);
      }
    } catch (err: any) {
      // Check for rate limit error (status 429 or code RATE_LIMIT_EXCEEDED)
      if (err.status === 429 || err.code === 'RATE_LIMIT_EXCEEDED') {
        const retryAfterMs = err.details?.retryAfterMs || 900000; // Default 15 minutes
        setRateLimitedUntil(Date.now() + retryAfterMs);
        setCountdown(Math.ceil(retryAfterMs / 1000));
      }
      setError(err.message || (isLoginMode ? '로그인에 실패했습니다.' : '회원가입에 실패했습니다.'));
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setError('');
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center bg-white/10 backdrop-blur-lg p-4 rounded-3xl mb-4">
            <Wallet className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">SH's Cash Flow</h1>
          <p className="text-indigo-200 mt-2 font-medium">스마트한 가계부 관리</p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-[2.5rem] shadow-2xl p-8">
          <h2 className="text-2xl font-black text-slate-800 mb-2">
            {isLoginMode ? '로그인' : '회원가입'}
          </h2>
          <p className="text-slate-500 mb-8">
            {isLoginMode ? '계정에 로그인하세요' : '새 계정을 만드세요'}
          </p>

          {error && (
            <div className={`${isRateLimited ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-rose-50 border-rose-200 text-rose-600'} border px-4 py-3 rounded-2xl mb-6 text-sm font-bold`}>
              {isRateLimited ? (
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>
                    {error}
                    {countdown > 0 && (
                      <span className="ml-2 text-amber-900">
                        ({Math.floor(countdown / 60)}:{String(countdown % 60).padStart(2, '0')})
                      </span>
                    )}
                  </span>
                </div>
              ) : (
                error
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLoginMode && (
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="이름"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:bg-white focus:border-indigo-500 outline-none transition-all font-bold text-slate-700 placeholder-slate-400"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="email"
                placeholder="이메일"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:bg-white focus:border-indigo-500 outline-none transition-all font-bold text-slate-700 placeholder-slate-400"
              />
            </div>

            <div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="비밀번호"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:bg-white focus:border-indigo-500 outline-none transition-all font-bold text-slate-700 placeholder-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {!isLoginMode && (
                <p className="text-xs text-slate-400 mt-1.5 ml-1">
                  8자 이상, 대소문자, 숫자, 특수문자(!@#$%^&* 등) 포함
                </p>
              )}
            </div>

            {!isLoginMode && (
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="비밀번호 확인"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:bg-white focus:border-indigo-500 outline-none transition-all font-bold text-slate-700 placeholder-slate-400"
                />
              </div>
            )}

            {isLoginMode && (
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-slate-600 font-medium">로그인 유지</span>
                </label>
                <button
                  type="button"
                  className="text-sm text-indigo-600 font-bold hover:text-indigo-700"
                >
                  비밀번호 찾기
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || isRateLimited}
              className="w-full py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-indigo-200 hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {isLoginMode ? '로그인' : '회원가입'}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <p className="text-slate-500 font-medium">
              {isLoginMode ? '계정이 없으신가요?' : '이미 계정이 있으신가요?'}
              <button
                type="button"
                onClick={toggleMode}
                className="ml-2 text-indigo-600 font-bold hover:text-indigo-700"
              >
                {isLoginMode ? '회원가입' : '로그인'}
              </button>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-indigo-200/60 text-sm mt-8 font-medium">
          SH's Cash Flow
        </p>
      </div>
    </div>
  );
};

export default LoginScreen;
