import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { loginApi, registerApi } from '../../services/api';
import { useAuth } from '../auth/AuthContext';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const AuthPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mode, setMode] = useState<'login' | 'register'>(
    searchParams.get('mode') === 'register' ? 'register' : 'login'
  );
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
  });

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
  });

  const handleLogin = async (data: z.infer<typeof loginSchema>) => {
    setServerError(null);
    setLoading(true);
    try {
      const res = await loginApi(data.email, data.password);
      login(res.token, res.user);
      navigate('/');
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (data: z.infer<typeof registerSchema>) => {
    setServerError(null);
    setLoading(true);
    try {
      await registerApi(data.name, data.email, data.password);
      setMode('login');
      setServerError(null);
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const inputClasses =
    'w-full px-3.5 py-2.5 bg-white border border-border rounded-input text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-crimson/20 focus:border-brand-crimson';

  return (
    <div className="max-w-md mx-auto w-full">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-xs font-semibold text-text-secondary hover:text-brand-navy mb-6 transition-colors"
      >
        <ArrowLeft size={14} />
        Back to Discovery
      </button>

      <div className="bg-white rounded-dialog border border-border shadow-sm overflow-hidden">
        {/* Tab Switcher */}
        <div className="grid grid-cols-2 border-b border-border">
          <button
            onClick={() => {
              setMode('login');
              setSearchParams({}, { replace: true });
            }}
            className={`py-4 text-sm font-semibold transition-colors ${
              mode === 'login'
                ? 'text-brand-navy border-b-2 border-brand-crimson'
                : 'text-text-secondary hover:text-brand-navy'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setMode('register');
              setSearchParams({ mode: 'register' }, { replace: true });
            }}
            className={`py-4 text-sm font-semibold transition-colors ${
              mode === 'register'
                ? 'text-brand-navy border-b-2 border-brand-crimson'
                : 'text-text-secondary hover:text-brand-navy'
            }`}
          >
            Create Account
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-4">
          <div>
            <h2 className="font-heading font-extrabold text-2xl text-brand-navy">
              {mode === 'login' ? 'Welcome back' : 'Join Eventra'}
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              {mode === 'login'
                ? 'Sign in to book tickets and manage your events.'
                : 'Create an account to start booking event tickets.'}
            </p>
          </div>

          {serverError && (
            <div className="flex items-start gap-2 p-3 text-sm text-semantic-error bg-red-50 border border-red-200 rounded-button">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                  Email
                </label>
                <input type="email" placeholder="you@example.com" {...loginForm.register('email')} className={inputClasses} />
                {loginForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-semantic-error">{loginForm.formState.errors.email.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                  Password
                </label>
                <input type="password" placeholder="••••••••" {...loginForm.register('password')} className={inputClasses} />
                {loginForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-semantic-error">{loginForm.formState.errors.password.message}</p>
                )}
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-brand-crimson hover:bg-brand-crimson-hover text-white font-semibold text-sm rounded-button transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? 'Signing In…' : (<><LogIn size={16} /> Sign In</>)}
              </button>
            </form>
          ) : (
            <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input type="text" placeholder="John Doe" {...registerForm.register('name')} className={inputClasses} />
                {registerForm.formState.errors.name && (
                  <p className="mt-1 text-xs text-semantic-error">{registerForm.formState.errors.name.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                  Email
                </label>
                <input type="email" placeholder="you@example.com" {...registerForm.register('email')} className={inputClasses} />
                {registerForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-semantic-error">{registerForm.formState.errors.email.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="At least 8 characters"
                  {...registerForm.register('password')}
                  className={inputClasses}
                />
                {registerForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-semantic-error">{registerForm.formState.errors.password.message}</p>
                )}
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-brand-crimson hover:bg-brand-crimson-hover text-white font-semibold text-sm rounded-button transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? 'Creating Account…' : (<><UserPlus size={16} /> Create Account</>)}
              </button>
            </form>
          )}

          {mode === 'register' && (
            <div className="flex items-center gap-2 p-3 text-xs text-semantic-success bg-green-50 border border-green-200 rounded-button">
              <CheckCircle2 size={14} className="flex-shrink-0" />
              <span>After creating your account, sign in to continue.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};