'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SimpleTestDashboard() {
  const [status, setStatus] = useState('Checking authentication...');
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    console.log('🔍 SimpleTest: Component mounted');
    testAuth();
  }, []);

  const testAuth = async () => {
    try {
      console.log('🔍 SimpleTest: Fetching /api/me');
      setStatus('Fetching user data...');
      
      const res = await fetch('/api/me', {
        credentials: 'include',
        cache: 'no-store'
      });

      console.log('🔍 SimpleTest: Response status:', res.status);
      
      if (res.ok) {
        const data = await res.json();
        console.log('✅ SimpleTest: User data received:', data);
        setUser(data);
        setStatus('Authentication successful!');
      } else {
        console.log('❌ SimpleTest: Not authenticated, status:', res.status);
        setStatus(`Not authenticated (Status: ${res.status})`);
        setTimeout(() => {
          router.push('/login');
        }, 2000);
      }
    } catch (error) {
      console.error('💥 SimpleTest: Error:', error);
      setStatus(`Error: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">🧪 Simple Test Dashboard</h1>
        
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Status:</h2>
          <p className="text-2xl">{status}</p>
        </div>

        {user && (
          <div className="bg-green-900/20 border border-green-500/50 rounded-xl p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4 text-green-400">✅ User Data:</h2>
            <pre className="bg-gray-900 p-4 rounded overflow-auto">
              {JSON.stringify(user, null, 2)}
            </pre>
          </div>
        )}

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4">Console Logs:</h2>
          <p className="text-gray-400 mb-2">Open browser console (F12) to see detailed logs</p>
          <div className="space-y-2">
            <button
              onClick={() => window.location.href = '/dashboard/farmer'}
              className="block w-full px-4 py-2 bg-green-600 rounded hover:bg-green-700 transition"
            >
              Go to Farmer Dashboard
            </button>
            <button
              onClick={() => window.location.href = '/dashboard/buyer'}
              className="block w-full px-4 py-2 bg-orange-600 rounded hover:bg-orange-700 transition"
            >
              Go to Buyer Dashboard
            </button>
            <button
              onClick={() => window.location.href = '/login'}
              className="block w-full px-4 py-2 bg-gray-700 rounded hover:bg-gray-600 transition"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
