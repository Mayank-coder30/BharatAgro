'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingCart,
  Store,
  Package,
  User,
  Settings,
  LogOut,
  Bell,
  Heart,
  History,
  CreditCard,
  HelpCircle,
  Menu,
  X,
  TrendingUp,
  Users,
  BarChart3,
  FileText
} from 'lucide-react';

export default function Sidebar({ userRole, userName, onLogout }) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Define navigation items based on user role
  const farmerNavItems = [
    { name: 'Dashboard', href: '/dashboard/farmer', icon: LayoutDashboard },
    { name: 'My Products', href: '/dashboard/farmer/products', icon: Package },
    { name: 'Orders', href: '/dashboard/farmer/orders', icon: ShoppingCart },
    { name: 'Analytics', href: '/dashboard/farmer/analytics', icon: BarChart3 },
    { name: 'Payouts', href: '/dashboard/farmer/payouts', icon: CreditCard },
    { name: 'Profile', href: '/dashboard/farmer/profile', icon: User },
    { name: 'Settings', href: '/dashboard/farmer/settings', icon: Settings },
    { name: 'Help', href: '/dashboard/farmer/help', icon: HelpCircle },
  ];

  const buyerNavItems = [
    { name: 'Dashboard', href: '/dashboard/buyer', icon: LayoutDashboard },
    { name: 'Marketplace', href: '/dashboard/buyer/marketplace', icon: Store },
    { name: 'My Cart', href: '/dashboard/buyer/cart', icon: ShoppingCart },
    { name: 'Orders', href: '/dashboard/buyer/orders', icon: Package },
    { name: 'Wishlist', href: '/dashboard/buyer/wishlist', icon: Heart },
    { name: 'Order History', href: '/dashboard/buyer/history', icon: History },
    { name: 'Profile', href: '/dashboard/buyer/profile', icon: User },
    { name: 'Settings', href: '/dashboard/buyer/settings', icon: Settings },
    { name: 'Help', href: '/dashboard/buyer/help', icon: HelpCircle },
  ];

  const navItems = userRole === 'FARMER' ? farmerNavItems : buyerNavItems;

  const NavLink = ({ item }) => {
    const isActive = pathname === item.href;
    const Icon = item.icon;

    return (
      <Link
        href={item.href}
        onClick={() => setIsMobileMenuOpen(false)}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
          isActive
            ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg shadow-green-500/30'
            : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
        }`}
      >
        <Icon className="w-5 h-5" />
        <span className="font-medium">{item.name}</span>
      </Link>
    );
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-gray-900 border border-gray-800 rounded-lg"
      >
        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 bg-gradient-to-b from-gray-900 via-gray-900 to-black border-r border-gray-800 z-40 transition-transform duration-300 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-gray-800">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center">
                <span className="text-2xl">🌾</span>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                  BharatAgro
                </h1>
                <p className="text-xs text-gray-400">
                  {userRole === 'FARMER' ? 'Farmer Portal' : 'Buyer Portal'}
                </p>
              </div>
            </Link>
          </div>

          {/* User Info */}
          <div className="px-6 py-4 border-b border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-full flex items-center justify-center border-2 border-green-500/30">
                <User className="w-6 h-6 text-green-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{userName || 'User'}</p>
                <p className="text-xs text-gray-400 capitalize">{userRole?.toLowerCase() || 'Member'}</p>
              </div>
              <div className="relative">
                <Bell className="w-5 h-5 text-gray-400 hover:text-white cursor-pointer transition-colors" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
            {navItems.map((item) => (
              <NavLink key={item.href} item={item} />
            ))}
          </nav>

          {/* Logout Button */}
          <div className="p-4 border-t border-gray-800">
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-200"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
