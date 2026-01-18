import { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useStore } from '../store';
import { cn } from '../lib/utils';
import {
    Languages,
    MessageSquare,
    History,
    Settings,
    ChevronLeft,
    ChevronRight,
    Sparkles
} from 'lucide-react';

export default function Sidebar() {
    const { isSidebarOpen, toggleSidebar } = useStore();
    const location = useLocation();

    // Close sidebar on mobile when route changes
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768 && isSidebarOpen) {
                // toggleSidebar(); // Removing this as it might cause state ping-pong on hydration.
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const navItems = [
        { to: '/translate', icon: Languages, label: 'Translate' },
        { to: '/chat', icon: MessageSquare, label: 'Chat' },
        { to: '/history', icon: History, label: 'History' },
        { to: '/settings', icon: Settings, label: 'Settings' },
    ];

    return (
        <aside
            className={cn(
                "fixed inset-y-0 left-0 z-30 h-full bg-card/80 backdrop-blur-xl border-r border-border transition-all duration-300 ease-in-out flex flex-col glass-sidebar",
                isSidebarOpen ? "w-64 translate-x-0" : "w-20 -translate-x-full md:translate-x-0"
            )}
        >
            <div className="h-16 flex items-center justify-between px-4 border-b border-border/40">
                <div className={cn("flex items-center gap-2 overflow-hidden", !isSidebarOpen && "md:justify-center w-full")}>
                    <div className="relative flex-shrink-0">
                        <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                            <Sparkles size={20} />
                        </div>
                        <div className="absolute inset-0 bg-primary/20 blur-lg rounded-full -z-10" />
                    </div>

                    <span className={cn(
                        "font-bold text-xl tracking-tight text-foreground transition-opacity duration-200",
                        !isSidebarOpen && "md:hidden"
                    )}>
                        Tarjmly
                    </span>
                </div>

                <button
                    onClick={toggleSidebar}
                    className="hidden md:flex p-1.5 rounded-full hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                >
                    {isSidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
                </button>
            </div>

            <nav className="flex-1 py-6 px-2 space-y-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) => cn(
                            "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative overflow-hidden",
                            isActive
                                ? "bg-primary/10 text-primary font-medium"
                                : "text-muted-foreground hover:bg-accent hover:text-foreground",
                            !isSidebarOpen && "md:justify-center md:px-2"
                        )}
                    >
                        <item.icon className={cn("flex-shrink-0 transition-transform duration-300",
                            isSidebarOpen ? "w-5 h-5" : "w-6 h-6",
                        )} />

                        <span className={cn(
                            "whitespace-nowrap transition-all duration-300 origin-left",
                            !isSidebarOpen && "md:hidden"
                        )}>
                            {item.label}
                        </span>

                        {/* Active Indicator Line for collapsed state */}
                        {!isSidebarOpen && location.pathname === item.to && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full md:block hidden" />
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-border/40">
                <div className={cn(
                    "rounded-xl bg-accent/50 p-3 flex items-center gap-3",
                    !isSidebarOpen && "md:justify-center md:p-2"
                )}>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-emerald-700 flex-shrink-0" />
                    {isSidebarOpen && (
                        <div className="overflow-hidden">
                            <p className="text-sm font-medium truncate">Local User</p>
                            <p className="text-xs text-muted-foreground truncate">Ollama Connected</p>
                        </div>
                    )}
                </div>
            </div>
        </aside>
    );
}
