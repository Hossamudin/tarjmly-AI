import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useStore } from '../store';
import { cn } from '../lib/utils';
import { Menu } from 'lucide-react';

export default function Layout() {
    const { isSidebarOpen, toggleSidebar } = useStore();

    return (
        <div className="flex h-screen w-full bg-background overflow-hidden">
            {/* Mobile Overlay */}
            <div
                className={cn(
                    "fixed inset-0 bg-black/50 z-20 md:hidden transition-opacity",
                    isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={toggleSidebar}
            />

            <Sidebar />

            <main className={cn(
                "flex-1 flex flex-col h-full transition-all duration-300 ease-in-out",
                isSidebarOpen ? "md:ml-64" : "md:ml-20"
            )}>
                <header className="h-14 border-b border-border/40 glass px-4 flex items-center justify-between md:hidden z-10">
                    <button onClick={toggleSidebar} className="p-2 -ml-2 rounded-md hover:bg-accent">
                        <Menu className="w-5 h-5" />
                    </button>
                    <span className="font-bold text-lg text-primary">Tarjmly</span>
                    <div className="w-8" /> {/* Spacer */}
                </header>

                <div className="flex-1 overflow-auto relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-transparent pointer-events-none" />
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
