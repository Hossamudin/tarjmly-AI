import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { useSearchParams, useLocation } from 'react-router-dom';
import { Send, User, Bot, Loader2, Sparkles, PlusCircle, MessageSquare } from 'lucide-react';
import { cn } from '../lib/utils';
import { ollama } from '../services/ollama';

export default function ChatPage() {
    const {
        currentSession,
        selectSession,
        createSession,
        addMessageToSession,
        settings,
        models,
    } = useStore();

    const location = useLocation();

    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get('id');
    const [input, setInput] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [selectedModel, setSelectedModel] = useState(settings?.defaultModel || 'translategemma:4b');
    const [streamingContent, setStreamingContent] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Load session from URL or State
    useEffect(() => {
        const state = (location as any).state as { sourceText?: string; translatedText?: string; selection?: string; context?: string } | null;

        if (state && !sessionId) {
            // "Discuss" mode
            const { sourceText, translatedText, selection, context } = state;

            // Format an introductory message
            const intro = `I'm working on this translation:\n\nOriginal: "${sourceText}"\nTranslated: "${translatedText}"\n${context ? `Context: ${context}\n` : ''}${selection ? `\nSpecifically discussing this part: "${selection}"` : ''}`;

            setInput(intro); // Pre-fill

            // Clear state so it doesn't persist on refresh
            window.history.replaceState({}, '');
        } else if (sessionId) {
            selectSession(sessionId);
        }
    }, [sessionId, selectSession, location.state]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [currentSession?.messages, isGenerating, streamingContent]);

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim() || isGenerating) return;

        const text = input;
        setInput('');
        setIsGenerating(true);

        let activeSessionId = currentSession?.id;

        // Create session if none active
        if (!activeSessionId) {
            const newId = await createSession(
                settings?.preferredSourceLang!,
                settings?.preferredTargetLang!
            );
            activeSessionId = newId;
        }

        // Add User Message
        await addMessageToSession(activeSessionId!, {
            id: crypto.randomUUID(),
            role: 'user',
            content: text,
            timestamp: Date.now()
        });

        try {
            // Prepare context
            const history = currentSession?.messages.map(m => ({
                role: m.role,
                content: m.content
            })) || [];

            // Add current query
            history.push({ role: 'user', content: text });

            // Let's use local streaming buffer
            setStreamingContent('');

            const finalResponse = await ollama.chat(history, selectedModel, (chunk) => {
                setStreamingContent(prev => prev + chunk);
            });

            // Save final message
            await addMessageToSession(activeSessionId!, {
                id: crypto.randomUUID(),
                role: 'assistant',
                content: finalResponse,
                timestamp: Date.now()
            });

            setStreamingContent(''); // Clear buffer after saving

        } catch (err) {
            console.error(err);
            await addMessageToSession(activeSessionId!, {
                id: crypto.randomUUID(),
                role: 'system',
                content: 'Error generating response: ' + (err as Error).message,
                timestamp: Date.now()
            });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleNewChat = () => {
        selectSession(''); // clear current
        // Remove ID from URL
        window.history.pushState({}, '', '/chat');
    };

    // Text Selection Handling
    const [selectionMenu, setSelectionMenu] = useState<{ x: number; y: number; text: string } | null>(null);

    useEffect(() => {
        const handleSelection = () => {
            const selection = window.getSelection();
            if (!selection || selection.isCollapsed || !selection.toString().trim()) {
                setSelectionMenu(null);
                return;
            }

            // Only show if selection is within a message bubble
            // A simple check is usually enough, or we can check parent node
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();

            setSelectionMenu({
                x: rect.left + rect.width / 2,
                y: rect.top - 10, // slightly above
                text: selection.toString()
            });
        };

        // Use mousup to capture final selection
        document.addEventListener('mouseup', handleSelection);
        return () => document.removeEventListener('mouseup', handleSelection);
    }, []);

    const handleRefineSelection = () => {
        if (!selectionMenu) return;
        setInput(`Regarding "${selectionMenu.text}": \n`);
        // clear selection
        window.getSelection()?.removeAllRanges();
        setSelectionMenu(null);
        // Focus input
        setTimeout(() => {
            const textarea = document.querySelector('textarea');
            textarea?.focus();
        }, 100);
    };

    return (
        <div className="flex h-full flex-col max-w-4xl mx-auto w-full md:px-4 relative">
            {/* Selection Menu Popover */}
            {selectionMenu && (
                <div
                    className="fixed z-50 animate-in fade-in zoom-in duration-200"
                    style={{ top: selectionMenu.y, left: selectionMenu.x, transform: 'translate(-50%, -100%)' }}
                >
                    <button
                        onClick={handleRefineSelection}
                        className="bg-primary text-primary-foreground px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-sm font-medium hover:scale-105 transition-transform"
                    >
                        <MessageSquare className="w-4 h-4" />
                        Ask AI
                    </button>
                    {/* Tiny arrow */}
                    <div className="w-3 h-3 bg-primary rotate-45 absolute bottom-[-6px] left-1/2 -translate-x-1/2 -z-10" />
                </div>
            )}

            {/* Model Selector Header */}
            <div className="flex items-center justify-between px-6 py-2 border-b border-border/50 bg-background/50 backdrop-blur sticky top-0 z-10 rounded-t-xl mt-2">
                <h2 className="text-lg font-bold flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    Chat
                </h2>
                <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="text-sm bg-accent/50 border border-border rounded-lg px-2 py-1 outline-none focus:ring-1 ring-primary/50"
                >
                    {models.map(m => <option key={m.name} value={m.name}>{m.name}</option>)}
                    {!models.length && <option value="translategemma:4b">translategemma:4b</option>}
                </select>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
                {!currentSession ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                            <Sparkles className="w-8 h-8 text-primary" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold">Start a new conversation</h2>
                            <p className="text-muted-foreground">Chat with {selectedModel}</p>
                        </div>
                    </div>
                ) : (
                    currentSession.messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={cn(
                                "flex gap-4 max-w-[85%]",
                                msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                            )}
                        >
                            <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm",
                                msg.role === 'user' ? "bg-primary text-white" : "bg-card border border-border"
                            )}>
                                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                            </div>

                            <div className={cn(
                                "p-4 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed whitespace-pre-wrap",
                                msg.role === 'user'
                                    ? "bg-primary text-primary-foreground rounded-tr-none"
                                    : "bg-card border border-border/50 rounded-tl-none glass-panel"
                            )}>
                                {msg.content}
                            </div>
                        </div>
                    ))
                )}

                {isGenerating && (
                    <div className="flex gap-4 max-w-[85%] mr-auto animate-pulse">
                        <div className="w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center">
                            <Bot size={16} />
                        </div>
                        <div className="p-4 rounded-2xl rounded-tl-none bg-card/50 border border-border/50 flex items-start gap-2 shadow-sm glass-panel w-full">
                            {streamingContent ? (
                                <div className="whitespace-pre-wrap text-sm md:text-base leading-relaxed">
                                    {streamingContent}
                                    <span className="inline-block w-1.5 h-4 ml-1 bg-primary animate-pulse align-middle" />
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span className="text-sm text-muted-foreground">Thinking...</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-background/80 backdrop-blur-lg border-t border-border mt-auto sticky bottom-0 z-10 w-full mb-10 md:mb-0 rounded-b-xl">
                <form
                    onSubmit={handleSend}
                    className="relative flex flex-col gap-2 p-3 rounded-2xl bg-card/80 backdrop-blur-xl border border-white/20 shadow-2xl focus-within:ring-2 focus-within:ring-primary/20 transition-all max-w-4xl mx-auto w-full"
                >
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        placeholder="Type a message..."
                        className="w-full bg-transparent border-none focus:ring-0 resize-none min-h-[60px] max-h-48 py-2 px-2 text-base scrollbar-hide placeholder:text-muted-foreground/50"
                        rows={1}
                    />

                    <div className="flex items-center justify-between pt-2 border-t border-border/30">
                        <button
                            type="button"
                            onClick={handleNewChat}
                            className="p-2 text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 text-xs font-medium"
                            title="New Chat"
                        >
                            <PlusCircle size={16} />
                            <span>New Topic</span>
                        </button>

                        <div className="flex items-center gap-2">
                            <span className="text-[10px] text-muted-foreground/50 hidden md:block">Cmd+Enter to send</span>
                            <button
                                type="submit"
                                disabled={!input.trim() || isGenerating}
                                className="p-2.5 rounded-xl bg-primary text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-600 transition-all shadow-lg hover:shadow-primary/25"
                            >
                                {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                            </button>
                        </div>
                    </div>
                </form>
                <div className="text-center mt-2 text-xs text-muted-foreground opacity-50">
                    AI can make mistakes. Check important info.
                </div>
            </div>
        </div>
    );
}
