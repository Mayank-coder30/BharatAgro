'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function BuyerDashboard() {
    const router = useRouter();

    useEffect(() => {
        const role = typeof window !== 'undefined' ? window.localStorage.getItem('role') : null;
        if (role !== 'buyer') router.replace('/login');
    }, [router]);

    return (
        <main className="min-h-screen bg-black text-white">
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 opacity-30 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-600 via-amber-400 to-transparent blur-3xl" />
                <div className="relative mx-auto max-w-6xl px-6 py-16">
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
                        Buyer Dashboard
                    </h1>
                    <p className="mt-2 text-gray-300">
                        Browse farm listings, find great deals, and get fresh produce.
                    </p>

                    <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="rounded-xl border border-amber-700/40 bg-gradient-to-br from-amber-900/40 to-black p-6">
                            <h2 className="text-lg font-semibold">Explore Listings</h2>
                            <p className="mt-2 text-sm text-gray-300">Find fresh farm produce at fair prices.</p>
                            <button className="mt-4 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 transition">
                                Browse
                            </button>
                        </div>

                        <div className="rounded-xl border border-amber-700/40 bg-gradient-to-br from-amber-900/40 to-black p-6">
                            <h2 className="text-lg font-semibold">Orders</h2>
                            <p className="mt-2 text-sm text-gray-300">Track your purchases and delivery status.</p>
                            <button className="mt-4 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 transition">
                                View Orders
                            </button>
                        </div>

                        <div className="rounded-xl border border-amber-700/40 bg-gradient-to-br from-amber-900/40 to-black p-6">
                            <h2 className="text-lg font-semibold">Saved Items</h2>
                            <p className="mt-2 text-sm text-gray-300">Keep favorites for quick access later.</p>
                            <button className="mt-4 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 transition">
                                View Saved
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}