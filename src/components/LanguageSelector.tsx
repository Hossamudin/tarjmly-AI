import { useState, useRef, useEffect } from 'react';
import { Check, ChevronsUpDown, Search } from 'lucide-react';
import { cn } from '../lib/utils';
import type { Language } from '../types';
import { SUPPORTED_LANGUAGES } from '../lib/languages';

interface LanguageSelectorProps {
    value: Language;
    onChange: (lang: Language) => void;
    label?: string;
    exclude?: string;
}

export default function LanguageSelector({ value, onChange, label, exclude }: LanguageSelectorProps) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredLanguages = SUPPORTED_LANGUAGES.filter(lang =>
        lang.code !== exclude &&
        (lang.name.toLowerCase().includes(search.toLowerCase()) ||
            lang.code.toLowerCase().includes(search.toLowerCase()))
    );

    return (
        <div className="relative" ref={containerRef}>
            {label && <label className="block text-sm font-medium mb-1.5 text-muted-foreground">{label}</label>}
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-background border border-input hover:bg-accent/50 transition-colors min-w-[140px]"
            >
                <span className="truncate flex items-center gap-2">
                    <span className="text-muted-foreground text-xs uppercase bg-accent px-1 rounded">{value.code}</span>
                    {value.name}
                </span>
                <ChevronsUpDown className="w-4 h-4 text-muted-foreground opacity-50" />
            </button>

            {open && (
                <div className="absolute z-50 mt-1 w-full rounded-lg border border-border bg-popover text-popover-foreground shadow-lg animate-in fade-in zoom-in-95 data-[side=bottom]:slide-in-from-top-2 max-h-[300px] flex flex-col">
                    <div className="p-2 border-b border-border sticky top-0 bg-popover rounded-t-lg">
                        <div className="relative">
                            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                            <input
                                autoFocus
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search language..."
                                className="w-full pl-8 pr-2 py-1.5 text-sm bg-accent/50 rounded-md outline-none focus:ring-1 focus:ring-primary/50"
                            />
                        </div>
                    </div>
                    <div className="overflow-y-auto p-1 flex-1">
                        {filteredLanguages.length === 0 ? (
                            <div className="py-6 text-center text-sm text-muted-foreground">No language found.</div>
                        ) : (
                            filteredLanguages.map(lang => (
                                <button
                                    key={lang.code}
                                    onClick={() => {
                                        onChange(lang);
                                        setOpen(false);
                                        setSearch('');
                                    }}
                                    className={cn(
                                        "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors text-left",
                                        value.code === lang.code ? "bg-primary/10 text-primary" : "hover:bg-accent"
                                    )}
                                >
                                    <span className={cn("w-4 h-4 flex items-center justify-center", value.code === lang.code ? "opacity-100" : "opacity-0")}>
                                        <Check className="w-3 h-3" />
                                    </span>
                                    <span>{lang.name}</span>
                                    <span className="ml-auto text-xs text-muted-foreground opacity-50">{lang.code}</span>
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
