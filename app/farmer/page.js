'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function FarmerDashboard() {
    const router = useRouter();

    useEffect(() => {
        const role = typeof window !== 'undefined' ? window.localStorage.getItem('role') : null;
        if (role !== 'farmer') router.replace('/login');
    }, [router]);

    return (
        <main className="min-h-screen bg-black text-white">
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 opacity-30 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-600 via-green-400 to-transparent blur-3xl" />
                <div className="relative mx-auto max-w-6xl px-6 py-16">
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
                        Farmer Dashboard
                    </h1>
                    <p className="mt-2 text-gray-300">
                        Manage your farm produce listings, track orders, and sell directly to buyers.
                    </p>

                    <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="rounded-xl border border-green-700/40 bg-gradient-to-br from-green-900/40 to-black p-6">
                            <h2 className="text-lg font-semibold">Active Listings</h2>
                            <p className="mt-2 text-sm text-gray-300">Add fresh farm produce items.</p>
                            <button className="mt-4 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 transition">
                                Manage Listings
                            </button>
                        </div>

                        <div className="rounded-xl border border-green-700/40 bg-gradient-to-br from-green-900/40 to-black p-6">
                            <h2 className="text-lg font-semibold">Orders</h2>
                            <p className="mt-2 text-sm text-gray-300">Track buyer orders and fulfillment status.</p>
                            <button className="mt-4 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 transition">
                                View Orders
                            </button>
                        </div>

                        <div className="rounded-xl border border-green-700/40 bg-gradient-to-br from-green-900/40 to-black p-6">
                            <h2 className="text-lg font-semibold">Analytics</h2>
                            <p className="mt-2 text-sm text-gray-300">Monitor produce sales and revenue.</p>
                            <button className="mt-4 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 transition">
                                View Analytics
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}