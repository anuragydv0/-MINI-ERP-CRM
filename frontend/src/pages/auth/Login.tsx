import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { LayoutDashboard, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const Login: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await login({ email, password });
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : (err as { message?: string })?.message || 'Invalid email or password';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-surface-container-low min-h-screen flex items-center justify-center p-4 antialiased selection:bg-primary-container selection:text-on-primary-container">
      {/* Subtle abstract background element for premium feel without clutter */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 flex items-center justify-center opacity-[0.03]">
        <LayoutDashboard size={800} strokeWidth={1} className="text-primary" />
      </div>

      {/* Login Card Container */}
      <main className="w-full max-w-[440px] bg-surface-container-lowest border border-outline-variant rounded-xl p-8 relative z-10 flex flex-col gap-8 shadow-sm">
        {/* Decorative Top Bar */}
        <div className="absolute top-0 left-0 w-full h-1 bg-primary rounded-t-xl"></div>
        
        {/* Header / Branding */}
        <header className="flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center text-on-primary mb-2 shadow-sm">
            <LayoutDashboard size={28} />
          </div>
          <h1 className="font-headline-sm text-headline-sm font-black text-on-surface tracking-tight">MINI ERP</h1>
          <p className="font-body-md text-body-md text-secondary">Sign in to your enterprise suite</p>
        </header>

        {/* Login Form */}
        <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
          {/* Email Field Group */}
          <div className="flex flex-col gap-2">
            <label className="font-label-md text-label-md text-on-surface-variant ml-1" htmlFor="email">Work Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none" size={20} />
              <input 
                id="email" 
                type="email" 
                placeholder="name@company.com" 
                required 
                disabled={isSubmitting}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-surface-container-lowest border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface placeholder:text-outline/70 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary-light transition-all duration-200"
              />
            </div>
          </div>

          {/* Password Field Group */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center ml-1">
              <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="password">Password</label>
              <a href="#" className="font-label-md text-label-md text-primary hover:text-primary-container transition-colors">Forgot password?</a>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none" size={20} />
              <input 
                id="password" 
                type={showPassword ? "text" : "password"} 
                placeholder="••••••••" 
                required 
                disabled={isSubmitting}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-12 py-3 bg-surface-container-lowest border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface placeholder:text-outline/70 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary-light transition-all duration-200"
              />
              <button 
                type="button" 
                id="toggle-password" 
                className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface transition-colors focus:outline-none p-1 rounded"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isSubmitting}
              >
                {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-error-container text-on-error-container p-3 rounded-lg text-label-md font-label-md text-center border border-error/20">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="pt-2">
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-primary text-on-primary font-label-md text-label-md py-3.5 rounded-lg hover:bg-primary-container active:scale-[0.98] transition-all duration-200 flex justify-center items-center gap-2 shadow-sm group disabled:opacity-70 disabled:active:scale-100"
            >
              <span>{isSubmitting ? 'Signing In...' : 'Sign In'}</span>
              {!isSubmitting && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
            </button>
          </div>
        </form>

        {/* Footer */}
        <footer className="text-center pt-2 border-t border-outline-variant/30">
          <p className="font-body-sm text-body-sm text-secondary">
            Don't have an account? <a href="#" className="text-primary font-medium hover:underline hover:text-primary-container transition-colors">Contact Administrator</a>
          </p>
        </footer>
      </main>
    </div>
  );
};
