'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/me')
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Not logged in');
      })
      .then(data => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <nav className="fixed top-3 left-0 right-0 z-50 ">
      <div className="px-5">
        <div className="flex justify-between h-16 bg-green-900/40 backdrop-blur-md border border-white/10 shadow-lg rounded-full px-4">
          <div className="flex items-center">
            <Link href="/" className="shrink-0">
              <span className="text-white text-2xl font-bold mx-3"><span className="text-orange-500">Bharat</span>Agro</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-4 mx-1">
            <Link href="/" className="text-white hover:bg-green-700 px-3 py-2 rounded-full transition-all duration-300 hover:scale-110 hover:shadow-lg">
              Home
            </Link>
            <Link href="/marketplace" className="text-white hover:bg-green-700 px-3 py-2 rounded-full transition-all duration-300 hover:scale-110 hover:shadow-lg">
              Marketplace
            </Link>
            <Link href="/about" className="text-white hover:bg-green-700 px-3 py-2 rounded-full transition-all duration-300 hover:scale-110 hover:shadow-lg">
              About
            </Link>
            {!loading && user ? (
              <Link href={`/dashboard/${user.role?.toLowerCase() === 'farmer' ? 'farmer' : 'buyer'}`} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full transition-all duration-300 border border-white/20 hover:scale-105">
                <div className="w-7 h-7 rounded-full bg-green-500 flex items-center justify-center text-sm font-bold text-white shadow-inner">
                  {user.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <span className="text-white font-medium">{user.name}</span>
              </Link>
            ) : !loading && (
              <>
                <Link href="/login" className="bg-white text-green-600 hover:bg-green-100 px-4 py-2 rounded-full font-medium transition-all duration-300 hover:scale-110 hover:shadow-lg">
                  Login
                </Link>
                <Link href="/register" className="bg-orange-500 text-white hover:bg-orange-400 px-4 py-2 rounded-full font-medium transition-all duration-300 hover:scale-110 hover:shadow-lg">
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-white hover:bg-green-700 p-2 rounded-md"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {isMobileMenuOpen ? (
                  <path d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-green-800/90 backdrop-blur-sm mt-2 rounded-xl shadow-lg">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link href="/" className="text-white block px-3 py-2 rounded-md hover:bg-green-700/70 transition-all duration-300 hover:scale-105 hover:shadow-md">
              Home
            </Link>
            <Link href="/marketplace" className="text-white block px-3 py-2 rounded-md hover:bg-green-700/70 transition-all duration-300 hover:scale-105 hover:shadow-md">
              Marketplace
            </Link>
            <Link href="/about" className="text-white block px-3 py-2 rounded-md hover:bg-green-700/70 transition-all duration-300 hover:scale-105 hover:shadow-md">
              About
            </Link>
            {!loading && user ? (
              <Link href={`/dashboard/${user.role?.toLowerCase() === 'farmer' ? 'farmer' : 'buyer'}`} className="text-green-300 font-bold block px-3 py-2 rounded-md hover:bg-green-700/70 transition-all duration-300 hover:scale-105 hover:shadow-md">
                Dashboard ({user.name})
              </Link>
            ) : !loading && (
              <>
                <Link href="/login" className="text-white block px-3 py-2 rounded-md hover:bg-green-700/70 transition-all duration-300 hover:scale-105 hover:shadow-md">
                  Login
                </Link>
                <Link href="/register" className="text-white block px-3 py-2 rounded-md hover:bg-green-700/70 transition-all duration-300 hover:scale-105 hover:shadow-md">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;