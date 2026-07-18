import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Heart, Mail, Lock, User, ArrowRight, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
  rememberMe: z.boolean().optional(),
});

const registerSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters' }),
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
});

type LoginFields = z.infer<typeof loginSchema>;
type RegisterFields = z.infer<typeof registerSchema>;

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [forgotEmailSent, setForgotEmailSent] = useState(false);

  // React Hook Form for Login
  const {
    register: registerLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors, isSubmitting: loginSubmitting },
  } = useForm<LoginFields>({
    resolver: zodResolver(loginSchema),
    defaultValues: { rememberMe: true }
  });

  // React Hook Form for Register
  const {
    register: registerSignUp,
    handleSubmit: handleSignUpSubmit,
    formState: { errors: registerErrors, isSubmitting: registerSubmitting },
  } = useForm<RegisterFields>({
    resolver: zodResolver(registerSchema),
  });

  const onLogin = async (data: LoginFields) => {
    try {
      await login(data.email, data.password);
      toast.success('Successfully logged in!');
      navigate('/dashboard');
    } catch (e: any) {
      toast.error(e.message || 'Login failed. Please check credentials.');
    }
  };

  const onSignUp = async (data: RegisterFields) => {
    try {
      await register(data.email, data.name);
      toast.success('Account created! Let\'s set up your space.');
      navigate('/profile'); // Head to onboarding/profile
    } catch (e: any) {
      toast.error(e.message || 'Registration failed.');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      toast.loading('Connecting with Google...', { id: 'g-login' });
      // Simulate Google OAuth
      await login('alex@couplespace.app', 'password');
      toast.success('Logged in with Google!', { id: 'g-login' });
      navigate('/dashboard');
    } catch (e) {
      toast.error('Google login failed.');
    }
  };

  return (
    <div className="min-h-screen text-white flex items-center justify-center p-6 relative">
      <div className="w-full max-w-md bg-background-secondary/40 border border-glass-border rounded-[32px] p-8 backdrop-blur-xl relative z-10 shadow-2xl">
        
        {/* LOGO */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-accent-indigo via-accent-blue to-accent-cyan flex items-center justify-center shadow-lg shadow-accent-indigo/25 mb-4">
            <Heart className="w-6 h-6 text-white" />
          </div>
          <h2 className="font-heading font-extrabold text-2xl tracking-wider">
            {mode === 'login' && 'Welcome Back'}
            {mode === 'register' && 'Create Your Space'}
            {mode === 'forgot' && 'Reset Password'}
          </h2>
          <p className="text-gray-400 text-sm mt-1 text-center">
            {mode === 'login' && 'Enter your details to sign in to your couple space.'}
            {mode === 'register' && 'Start your private relationship space today.'}
            {mode === 'forgot' && 'We\'ll send instructions to restore your password.'}
          </p>
        </div>

        {/* FORMS */}
        <AnimatePresence mode="wait">
          {mode === 'login' && (
            <motion.form
              key="login"
              onSubmit={handleLoginSubmit(onLogin)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-4 text-left"
            >
              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-300 px-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    {...registerLogin('email')}
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-glass-border rounded-xl focus:border-accent-indigo focus:outline-none transition-colors text-sm"
                  />
                </div>
                {loginErrors.email && (
                  <span className="text-xs text-rose-400 px-1">{loginErrors.email.message}</span>
                )}
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center px-1">
                  <label className="text-xs font-semibold text-gray-300">Password</label>
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-xs text-accent-cyan hover:underline"
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    {...registerLogin('password')}
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-glass-border rounded-xl focus:border-accent-indigo focus:outline-none transition-colors text-sm"
                  />
                </div>
                {loginErrors.password && (
                  <span className="text-xs text-rose-400 px-1">{loginErrors.password.message}</span>
                )}
              </div>

              {/* Remember Me */}
              <div className="flex items-center gap-2 px-1">
                <input
                  type="checkbox"
                  id="rememberMe"
                  {...registerLogin('rememberMe')}
                  className="rounded border-glass-border bg-white/5 text-accent-indigo focus:ring-0 w-4 h-4"
                />
                <label htmlFor="rememberMe" className="text-xs text-gray-400 select-none cursor-pointer">
                  Remember me for 30 days
                </label>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loginSubmitting}
                className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-accent-indigo to-accent-blue text-white font-bold hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loginSubmitting ? 'Signing In...' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.form>
          )}

          {mode === 'register' && (
            <motion.form
              key="register"
              onSubmit={handleSignUpSubmit(onSignUp)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-4 text-left"
            >
              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-300 px-1">Your Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Alex or Taylor"
                    {...registerSignUp('name')}
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-glass-border rounded-xl focus:border-accent-indigo focus:outline-none transition-colors text-sm"
                  />
                </div>
                {registerErrors.name && (
                  <span className="text-xs text-rose-400 px-1">{registerErrors.name.message}</span>
                )}
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-300 px-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    {...registerSignUp('email')}
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-glass-border rounded-xl focus:border-accent-indigo focus:outline-none transition-colors text-sm"
                  />
                </div>
                {registerErrors.email && (
                  <span className="text-xs text-rose-400 px-1">{registerErrors.email.message}</span>
                )}
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-300 px-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    {...registerSignUp('password')}
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-glass-border rounded-xl focus:border-accent-indigo focus:outline-none transition-colors text-sm"
                  />
                </div>
                {registerErrors.password && (
                  <span className="text-xs text-rose-400 px-1">{registerErrors.password.message}</span>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={registerSubmitting}
                className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-accent-indigo to-accent-blue text-white font-bold hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {registerSubmitting ? 'Registering...' : 'Create Account'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.form>
          )}

          {mode === 'forgot' && (
            <motion.div
              key="forgot"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-4 text-left"
            >
              {forgotEmailSent ? (
                <div className="py-6 text-center">
                  <p className="text-sm text-emerald-400 font-semibold mb-2">Reset link sent! 🚀</p>
                  <p className="text-xs text-gray-400">Please check your inbox (and spam folder) for instructions.</p>
                  <button
                    onClick={() => {
                      setForgotEmailSent(false);
                      setMode('login');
                    }}
                    className="mt-6 text-xs text-accent-cyan hover:underline"
                  >
                    Back to Sign In
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-300 px-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="email"
                        placeholder="you@example.com"
                        id="forgotEmail"
                        className="w-full pl-11 pr-4 py-3 bg-white/5 border border-glass-border rounded-xl focus:border-accent-indigo focus:outline-none transition-colors text-sm"
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const email = (document.getElementById('forgotEmail') as HTMLInputElement)?.value;
                      if (!email || !email.includes('@')) {
                        toast.error('Please enter a valid email address');
                        return;
                      }
                      setForgotEmailSent(true);
                      toast.success('Reset email sent!');
                    }}
                    className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-accent-indigo to-accent-blue text-white font-bold hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center"
                  >
                    Send Reset Link
                  </button>
                  <button
                    onClick={() => setMode('login')}
                    className="w-full text-center text-xs text-gray-400 mt-2 hover:underline"
                  >
                    Cancel
                  </button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* SOCIAL LOGIN */}
        {mode !== 'forgot' && (
          <div className="mt-8">
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-[1px] bg-glass-border" />
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Or continue with</span>
              <div className="flex-1 h-[1px] bg-glass-border" />
            </div>

            <button
              onClick={handleGoogleLogin}
              className="w-full py-3 rounded-xl bg-white/5 border border-glass-border hover:bg-white/10 text-white font-semibold transition-all flex items-center justify-center gap-3"
            >
              <Globe className="w-4 h-4 text-amber-500" />
              <span>Continue with Google</span>
            </button>
          </div>
        )}

        {/* TOGGLE MODES */}
        <div className="mt-8 text-center text-xs text-gray-400">
          {mode === 'login' && (
            <p>
              Don't have an account?{' '}
              <button onClick={() => setMode('register')} className="text-accent-cyan font-semibold hover:underline">
                Create Space
              </button>
            </p>
          )}
          {mode === 'register' && (
            <p>
              Already have a space?{' '}
              <button onClick={() => setMode('login')} className="text-accent-cyan font-semibold hover:underline">
                Sign In
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
