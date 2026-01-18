import { useStore } from '../store';
import { useNavigate } from 'react-router-dom';
import { Clock, MessageSquare, Trash2, ArrowRight } from 'lucide-react';

export default function HistoryPage() {
    const { sessions, deleteSession } = useStore();
    const navigate = useNavigate();

    const formatDate = (ts: number) => {
        return new Date(ts).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
        });
    };

    const handleOpenSession = (id: string) => {
        // For now, everything opens in Chat view for simplicity of "Previous sessions of translations and chat"
        // unless we want to distinguish.
        // Since TranslationPage doesn't load ID from URL yet, let's direct to ChatPage which does.
        navigate(`/chat?id=${id}`);
    };

    return (
        <div className="max-w-4xl mx-auto p-6 md:p-8 space-y-6">
            <header>
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-700">History</h1>
                <p className="text-muted-foreground mt-2">Your past translations and conversations.</p>
            </header>

            <div className="grid gap-4">
                {sessions.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground bg-accent/20 rounded-xl border border-dashed border-border">
                        <Clock className="w-12 h-12 mx-auto mb-3 opacity-20" />
                        <p>No history yet.</p>
                    </div>
                ) : (
                    sessions.map((session) => (
                        <div
                            key={session.id}
                            className="group flex items-center justify-between p-4 rounded-xl bg-card glass-panel hover:border-primary/50 transition-all cursor-pointer"
                            onClick={() => handleOpenSession(session.id)}
                        >
                            <div className="flex items-center gap-4 overflow-hidden">
                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                                    <MessageSquare size={18} />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-medium truncate text-foreground">
                                        {session.title || (session.messages[0]?.content.substring(0, 50) + '...') || 'Empty Session'}
                                    </h3>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <span>{formatDate(session.createdAt)}</span>
                                        <span>•</span>
                                        <span className="uppercase">{session.sourceLang.code} → {session.targetLang.code}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={(e) => { e.stopPropagation(); deleteSession(session.id); }}
                                    className="p-2 rounded-lg hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                                <button className="p-2 rounded-lg hover:bg-accent text-primary">
                                    <ArrowRight size={16} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
