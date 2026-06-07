'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react';
import { signIn } from 'next-auth/react';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('buyer');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    
    if (!email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = 'Invalid email format';
    if (!password) newErrors.password = 'Password is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      console.log('Attempting login...');
      
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      
      console.log('Login response status:', res.status);
      const data = await res.json();
      console.log('Login response data:', data);

      if (!res.ok) {
        setErrors(prev => ({ ...prev, form: data.error || 'Login failed' }));
        setIsLoading(false);
        return;
      }

      console.log('Login successful, role from API:', data.role);

      // Successful login - redirect based on role from API response
      const userRole = (data.role || '').toUpperCase(); // Ensure uppercase
      console.log('User role (uppercase):', userRole);
      
      let redirectPath;
      if (userRole === 'FARMER') {
        redirectPath = '/dashboard/farmer';
      } else if (userRole === 'BUYER') {
        redirectPath = '/dashboard/buyer';
      } else if (userRole === 'ADMIN') {
        redirectPath = '/dashboard/admin';
      } else {
        // Fallback to buyer if role is unclear
        console.warn('Unknown role, defaulting to buyer');
        redirectPath = '/dashboard/buyer';
      }
      
      console.log('Redirecting to:', redirectPath);

      // Force a hard redirect
      window.location.href = redirectPath;
      
    } catch (err) {
      console.error('Login error', err);
      setErrors(prev => ({ ...prev, form: 'Login failed. Please try again.' }));
      setIsLoading(false);
    }
  };

  const getRoleConfig = () => {
    switch (role) {
      case 'farmer':
        return { color: 'green', gradient: 'from-green-500 to-green-600', icon: '🌾', title: 'Farmer' };
      case 'buyer':
        return { color: 'orange', gradient: 'from-orange-500 to-orange-600', icon: '🛒', title: 'Buyer' };
      case 'admin':
        return { color: 'blue', gradient: 'from-blue-500 to-blue-600', icon: '⚡', title: 'Admin' };
      default:
        return { color: 'orange', gradient: 'from-orange-500 to-orange-600', icon: '🛒', title: 'Buyer' };
    }
  };

  const roleConfig = getRoleConfig();

  return (
    <section className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white flex items-center justify-center py-12 px-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 right-20 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 left-20 w-64 h-64 bg-green-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>

      <div className="w-full max-w-md mx-auto relative z-10">
        <div className="bg-gradient-to-br from-gray-800/90 via-gray-900/90 to-black/90 backdrop-blur-xl border border-gray-700 rounded-3xl shadow-2xl p-8 transform hover:scale-105 transition-transform duration-500">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="mb-4">
              <span className="text-4xl">{roleConfig.icon}</span>
            </div>
            <h1 className="text-4xl font-bold mb-2">
              <span className="bg-gradient-to-r from-orange-400 to-green-400 bg-clip-text text-transparent">
                Welcome Back
              </span>
            </h1>
            <p className="text-gray-400 text-lg">
              Sign in to BharatAgro
            </p>
          </div>

          {/* Role Selector */}
          <div className="flex justify-center gap-3 mb-8">
            {[
              { key: 'buyer', icon: '🛒', label: 'Buyer' },
              { key: 'farmer', icon: '🌾', label: 'Farmer' },
              { key: 'admin', icon: '⚡', label: 'Admin' }
            ].map((roleOption) => (
              <button
                key={roleOption.key}
                type="button"
                onClick={() => setRole(roleOption.key)}
                className={`flex items-center gap-2 px-4 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                  role === roleOption.key
                    ? `bg-gradient-to-r ${roleConfig.gradient} text-white shadow-lg`
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
                }`}
              >
                <span>{roleOption.icon}</span>
                <span>{roleOption.label}</span>
              </button>
            ))}
          </div>

          {/* Social Login Options */}
          <div className="mb-8">
            <div className="mt-6">
              <button
                onClick={() => signIn("google", { callbackUrl: "/dashboard/buyer" })}
                className="w-full py-3 rounded-xl bg-white text-gray-900 font-bold flex items-center justify-center gap-3 transition-all transform hover:scale-105 hover:bg-gray-100 shadow-lg"
              >
                <svg className="w-6 h-6" viewBox="0 0 48 48" aria-hidden="true">
                  <g>
                    <path fill="#4285F4" d="M24 9.5c3.54 0 6.7 1.22 9.19 3.23l6.85-6.85C36.68 2.54 30.77 0 24 0 14.82 0 6.73 5.8 2.69 14.09l7.98 6.2C12.13 13.13 17.57 9.5 24 9.5z"/>
                    <path fill="#34A853" d="M46.1 24.55c0-1.64-.15-3.22-.42-4.74H24v9.01h12.42c-.54 2.9-2.18 5.36-4.65 7.01l7.19 5.59C43.93 37.13 46.1 31.3 46.1 24.55z"/>
                    <path fill="#FBBC05" d="M10.67 28.29c-1.13-3.29-1.13-6.85 0-10.14l-7.98-6.2C.99 16.09 0 19.92 0 24c0 4.08.99 7.91 2.69 12.05l7.98-6.2z"/>
                    <path fill="#EA4335" d="M24 48c6.48 0 11.93-2.15 15.9-5.85l-7.19-5.59c-2.01 1.35-4.59 2.15-8.71 2.15-6.43 0-11.87-3.63-13.33-8.79l-7.98 6.2C6.73 42.2 14.82 48 24 48z"/>
                  </g>
                </svg>
                Continue with Google
              </button>
            </div>
            <div className="relative text-center mt-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700"></div>
              </div>
              <div className="relative">
                <span className="px-4 bg-gray-900 text-gray-500 text-sm">or continue with email</span>
              </div>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Form Error */}
            {errors.form && (
              <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-red-400 text-sm">{errors.form}</p>
              </div>
            )}

            <div className="relative">
              <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 bg-gray-800 border rounded-xl focus:outline-none focus:ring-2 transition-colors ${
                    errors.email ? 'border-red-500 focus:ring-red-500' : 'border-gray-700 focus:ring-green-500 focus:border-green-500'
                  }`}
                  placeholder="Enter your email address"
                />
                {errors.email && <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-500" />}
              </div>
              {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pl-10 pr-12 py-3 bg-gray-800 border rounded-xl focus:outline-none focus:ring-2 transition-colors ${
                    errors.password ? 'border-red-500 focus:ring-red-500' : 'border-gray-700 focus:ring-green-500 focus:border-green-500'
                  }`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-300"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-green-500 bg-gray-800 border-gray-600 rounded focus:ring-green-500"
                />
                <span className="text-sm text-gray-400">Remember me</span>
              </label>
              <Link href="/forgot-password" className="text-green-400 hover:text-green-300 text-sm font-medium hover:underline">
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 ${
                isLoading
                  ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  : `bg-gradient-to-r ${roleConfig.gradient} text-white hover:shadow-2xl`
              }`}
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Signing in...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-3">
                  <span>{roleConfig.icon}</span>
                  <span>Sign in</span>
                </div>
              )}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-8 text-center text-gray-400">
            Don't have an account?{' '}
            <Link href="/register" className="text-green-400 hover:text-green-300 font-semibold hover:underline">
              Create one here
            </Link>
          </div>

          {/* Demo Credentials */}
          <div className="mt-6 p-4 bg-gray-800/50 rounded-xl border border-gray-700">
            <p className="text-sm text-gray-400 text-center mb-2">Demo Credentials:</p>
            <div className="text-xs text-gray-500 text-center space-y-1">
              <p><strong>Farmer:</strong> farmer@test.com / password123</p>
              <p><strong>Buyer:</strong> buyer@test.com / password123</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
