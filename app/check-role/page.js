'use client';
import { useEffect, useState } from 'react';

export default function CheckUserRole() {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const res = await fetch('/api/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setUserData(data);
      } else {
        setUserData({ error: 'Not logged in' });
      }
    } catch (error) {
      setUserData({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 bg-gray-900 min-h-screen text-white">Loading...</div>;

  return (
    <div className="p-8 bg-gray-900 min-h-screen text-white">
      <h1 className="text-3xl font-bold mb-6">🔍 User Role Checker</h1>
      
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-4">Current User Data:</h2>
        <pre className="bg-gray-900 p-4 rounded overflow-auto text-sm">
          {JSON.stringify(userData, null, 2)}
        </pre>
      </div>

      {userData && !userData.error && (
        <div className="mt-6 bg-blue-900/20 border border-blue-500/50 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4 text-blue-400">Quick Info:</h2>
          <div className="space-y-2">
            <p><strong>Email:</strong> {userData.email}</p>
            <p><strong>Name:</strong> {userData.name}</p>
            <p><strong>Role:</strong> <span className="text-2xl font-bold text-yellow-400">{userData.role}</span></p>
            <p><strong>Expected Dashboard:</strong> /dashboard/{userData.role?.toLowerCase()}</p>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-2">
        <a 
          href="/dashboard/farmer" 
          className="block px-4 py-3 bg-green-600 rounded hover:bg-green-700 transition text-center"
        >
          Go to Farmer Dashboard
        </a>
        <a 
          href="/dashboard/buyer" 
          className="block px-4 py-3 bg-orange-600 rounded hover:bg-orange-700 transition text-center"
        >
          Go to Buyer Dashboard
        </a>
        <a 
          href="/login" 
          className="block px-4 py-3 bg-gray-700 rounded hover:bg-gray-600 transition text-center"
        >
          Go to Login
        </a>
      </div>
    </div>
  );
}
