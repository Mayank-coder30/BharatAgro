
// components/DashboardLayout.js
"use client";
import React, { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { FiHome, FiUsers, FiSettings, FiBarChart2, FiLogOut, FiCalendar, FiCheckCircle, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import BackgroundGradient from "@/components/BackgroundGradient";

export default function DashboardLayout({ children }) {
    const { data: session, status } = useSession();
    const router = useRouter();
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(true);

    React.useEffect(() => {
        if (status === "unauthenticated") {
            router.replace("/login");
        }
    }, [status, router]);

    if (status === "loading") {
        return <div className="min-h-screen flex items-center justify-center text-gray-700">Loading...</div>;
    }
    if (status === "unauthenticated") {
        return null;
    }

    return (
        <div className="min-h-screen flex relative">
            <BackgroundGradient />
            {/* Sidebar - fixed below navbar */}
            <div
                className={`fixed top-24 left-0 h-[calc(100vh-6rem)] z-20 transition-all duration-300 p-1 ${sidebarOpen ? 'w-64' : 'w-20'} overflow-hidden`}
            >
                <div className={`h-full bg-gradient-to-br from-[#1b1735]/90 via-purple-900/40 to-[#251c4a]/90 backdrop-blur-md text-white flex flex-col shadow-xl rounded-2xl border-r border-[#29244d] ${sidebarOpen ? 'p-4' : 'p-1 items-center'}`}>
                    <div className={`mb-8 ${sidebarOpen ? 'px-4 pt-4' : 'p-0 flex flex-col items-center'}`}>
                        {sidebarOpen && (
                            <>
                                <div className="text-2xl font-bold pt-4">
                                    <span className="text-white">Voice</span>
                                    <span className="text-indigo-400">Flare</span>
                                </div>
                                <p className="text-indigo-200 text-sm">Community Governance Platform</p>
                            </>
                        )}
                    </div>

                    <nav className="flex-1 pt-3">
                        <ul className="space-y-2">
                            <li>
                                <Link href="/dashboard" className={`flex items-center rounded-lg transition-colors ${sidebarOpen ? 'p-3' : 'p-2 justify-center'} ${pathname === '/dashboard' ? 'bg-indigo-700/80 font-bold shadow' : 'hover:bg-indigo-700/60'}` }>
                                    <FiHome className="w-6 h-6" />
                                    {sidebarOpen && <span className="ml-3">Dashboard</span>}
                                </Link>
                            </li>
                            <li>
                                <Link href="/dashboard/communities" className={`flex items-center rounded-lg transition-colors ${sidebarOpen ? 'p-3' : 'p-2 justify-center'} ${pathname.startsWith('/dashboard/communities') ? 'bg-indigo-700/80 font-bold shadow' : 'hover:bg-indigo-700/60'}` }>
                                    <FiUsers className="w-6 h-6" />
                                    {sidebarOpen && <span className="ml-3">My Communities</span>}
                                </Link>
                            </li>
                            <li>
                                <Link href="/dashboard/polls" className={`flex items-center rounded-lg transition-colors ${sidebarOpen ? 'p-3' : 'p-2 justify-center'} ${pathname.startsWith('/dashboard/polls') ? 'bg-indigo-700/80 font-bold shadow' : 'hover:bg-indigo-700/60'}` }>
                                    <FiCheckCircle className="w-6 h-6" />
                                    {sidebarOpen && <span className="ml-3">Active Polls</span>}
                                </Link>
                            </li>
                            <li>
                                <Link href="/dashboard/analytics" className={`flex items-center rounded-lg transition-colors ${sidebarOpen ? 'p-3' : 'p-2 justify-center'} ${pathname.startsWith('/dashboard/analytics') ? 'bg-indigo-700/80 font-bold shadow' : 'hover:bg-indigo-700/60'}` }>
                                    <FiBarChart2 className="w-6 h-6" />
                                    {sidebarOpen && <span className="ml-3">Analytics</span>}
                                </Link>
                            </li>
                            <li>
                                <Link href="/dashboard/settings" className={`flex items-center rounded-lg transition-colors ${sidebarOpen ? 'p-3' : 'p-2 justify-center'} ${pathname.startsWith('/dashboard/settings') ? 'bg-indigo-700/80 font-bold shadow' : 'hover:bg-indigo-700/60'}` }>
                                    <FiSettings className="w-6 h-6" />
                                    {sidebarOpen && <span className="ml-3">Settings</span>}
                                </Link>
                            </li>
                        </ul>
                    </nav>

                    <div className={`mt-auto border-t border-indigo-700/40 ${sidebarOpen ? 'px-0 py-2' : 'p-2'}`}>
                        <div className={`flex items-center mb-4 ${sidebarOpen ? '' : 'justify-center'}`}>
                            {session?.user?.image && (
                                <img
                                    src={session.user.image}
                                    alt="Profile"
                                    className={`rounded-full border-2 border-indigo-400 object-cover ${sidebarOpen ? 'w-10 h-10 mr-3' : 'w-8 h-8'}`}
                                />
                            )}
                            {sidebarOpen && (
                                <div>
                                    <p className="font-medium">{session?.user?.name}</p>
                                    <p className="text-indigo-200 text-sm">{session?.user?.email}</p>
                                </div>
                            )}
                        </div>
                        <button
                            onClick={() => signOut({ callbackUrl: "/" })}
                            className={`flex items-center w-full rounded-lg hover:bg-indigo-700/60 transition-colors text-left ${sidebarOpen ? 'py-0 px-2' : 'p-2 justify-center'}`}
                        >
                            <FiLogOut className="w-6 h-6" />
                            {sidebarOpen && <span className="ml-3">Log Out</span>}
                        </button>
                    </div>
                </div>
            </div>

            {/* Sidebar toggle button */}
            <button
                className="fixed top-28 left-5 z-30 bg-indigo-700/80 text-white rounded-full p-2 shadow-lg hover:bg-indigo-800 transition-all duration-300"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
            >
                {sidebarOpen ? <FiChevronLeft className="w-5 h-5" /> : <FiChevronRight className="w-5 h-5" />}
            </button>

            {/* Main Content - add left margin if sidebar is open */}
            <div className={`flex-1 p-8 pt-24 z-10 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
                {children}
            </div>
        </div>
    );
}