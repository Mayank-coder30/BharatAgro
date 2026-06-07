'use client';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Home,
  ShoppingCart,
  Store,
  Package,
  User,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
  ChevronDown,
  Search,
  DollarSign,
  BarChart3,
  Heart,
  Truck
} from 'lucide-react';

export default function DashboardLayout({ children, userRole }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const res = await fetch('/api/me', {
        credentials: 'include',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        setUser({
          name: 'User',
          email: 'user@example.com',
          role: userRole.toUpperCase()
        });
      }
    } catch (error) {
      setUser({
        name: 'User',
        email: 'user@example.com',
        role: userRole.toUpperCase()
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/logout', { method: 'POST' });
      setUser(null);
      router.push('/login');
    } catch (error) {
      router.push('/login');
    }
  };

  const getNavigationItems = () => {
    const farmerItems = [
      { icon: Home, label: 'Dashboard', href: '/dashboard/farmer' },
      { icon: Package, label: 'My Products', href: '/dashboard/farmer/products' },
      { icon: ShoppingCart, label: 'Orders', href: '/dashboard/farmer/orders' },
      { icon: DollarSign, label: 'Earnings', href: '/dashboard/farmer/earnings' },
      { icon: BarChart3, label: 'Analytics', href: '/dashboard/farmer/analytics' },
      { icon: User, label: 'Profile', href: '/dashboard/farmer/profile' },
      { icon: Settings, label: 'Settings', href: '/dashboard/farmer/settings' },
    ];

    const buyerItems = [
      { icon: Home, label: 'Dashboard', href: '/dashboard/buyer' },
      { icon: Store, label: 'Marketplace', href: '/dashboard/buyer/marketplace' },
      { icon: ShoppingCart, label: 'Cart', href: '/dashboard/buyer/cart' },
      { icon: Truck, label: 'My Orders', href: '/dashboard/buyer/orders' },
      { icon: Heart, label: 'Wishlist', href: '/dashboard/buyer/wishlist' },
      { icon: User, label: 'Profile', href: '/dashboard/buyer/profile' },
      { icon: Settings, label: 'Settings', href: '/dashboard/buyer/settings' },
    ];

    return userRole === 'farmer' ? farmerItems : buyerItems;
  };

  const navigationItems = getNavigationItems();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white flex items-center justify-center">
        <div className="backdrop-blur-xl bg-white/5 rounded-2xl p-8 border border-white/10 text-center shadow-xl">
          <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white font-sans">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-green-500/20 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-500/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Top Header */}
      <header className="fixed top-0 left-0 right-0 h-16 backdrop-blur-xl bg-black/50 border-b border-white/10 z-50">
        <div className="h-full px-4 flex items-center justify-between">
          {/* Left: Logo + Menu Toggle */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors lg:block hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors lg:hidden"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            
            <Link href={`/dashboard/${userRole}`} className="flex items-center gap-2">
              <span className="text-2xl">🌾</span>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-emerald-500 tracking-tight">
                BharatAgro
              </span>
            </Link>
            
            <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-semibold capitalize tracking-wide ml-2 border border-green-500/20">
              {userRole}
            </span>
          </div>

          {/* Center: Search */}
          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <div className="relative w-full group">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-green-400 transition-colors" />
              <input
                type="text"
                placeholder="Search..."
                className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border border-gray-700/50 rounded-lg focus:bg-gray-800 focus:border-green-500/50 focus:ring-2 focus:ring-green-500/20 transition-all text-sm outline-none text-white placeholder-gray-500"
              />
            </div>
          </div>

          {/* Right: Notifications + Profile */}
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]"></span>
            </button>
            
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 p-1.5 hover:bg-white/10 rounded-lg transition-colors ml-2"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-600 text-white rounded-full flex items-center justify-center font-bold text-sm shadow-lg">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="hidden md:block text-left mr-1">
                  <p className="text-sm font-semibold text-white leading-none">{user?.name || 'User'}</p>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400 hidden md:block" />
              </button>

              {/* Profile Dropdown */}
              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 backdrop-blur-xl bg-gray-900/90 border border-white/10 rounded-xl shadow-2xl py-1 z-50">
                  <div className="px-4 py-3 border-b border-white/10 mb-1">
                    <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                    <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                  </div>
                  <Link
                    href={`/dashboard/${userRole}/profile`}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                    onClick={() => setProfileDropdownOpen(false)}
                  >
                    <User className="w-4 h-4 text-gray-400" />
                    My Profile
                  </Link>
                  <Link
                    href={`/dashboard/${userRole}/settings`}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                    onClick={() => setProfileDropdownOpen(false)}
                  >
                    <Settings className="w-4 h-4 text-gray-400" />
                    Settings
                  </Link>
                  <div className="h-px bg-white/10 my-1"></div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors w-full text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={`fixed top-16 left-0 bottom-0 backdrop-blur-xl bg-black/30 border-r border-white/10 transition-all duration-300 z-40 ${
          sidebarOpen ? 'w-64' : 'w-20'
        } hidden lg:flex flex-col`}
      >
        <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
               <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-green-500/20 text-green-400 font-medium border border-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.1)]'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
                title={!sidebarOpen ? item.label : ''}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-green-400' : 'text-gray-400'}`} />
                {sidebarOpen && <span className="text-sm">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-16 bg-black/80 backdrop-blur-sm z-40 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-gray-900 border-r border-white/10 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <nav className="p-3 space-y-1 overflow-y-auto h-full">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-green-500/20 text-green-400 font-medium'
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-green-400' : 'text-gray-400'}`} />
                    <span className="text-sm">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main
        className={`pt-16 transition-all duration-300 min-h-screen relative z-10 ${
          sidebarOpen ? 'lg:pl-64' : 'lg:pl-20'
        }`}
      >
        <div className="p-6 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
