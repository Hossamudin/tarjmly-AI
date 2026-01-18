import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import LanguageSelector from '../components/LanguageSelector';
import { ArrowRightLeft, Copy, Check, Sparkles, AlertCircle, X, Loader2, MessageSquare, Settings2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { ollama } from '../services/ollama';

export default function TranslationPage() {
    const { settings, createSession, addMessageToSession, models } = useStore();
    const navigate = useNavigate();

    // Local state for immediate interaction
    const [sourceLang, setSourceLang] = useState(settings?.preferredSourceLang || { code: 'en', name: 'English' });
    const [targetLang, setTargetLang] = useState(settings?.preferredTargetLang || { code: 'ar', name: 'Arabic' });
    const [sourceText, setSourceText] = useState('');
    const [translatedText, setTranslatedText] = useState('');
    const [context, setContext] = useState('');
    const [isTranslating, setIsTranslating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [showContext, setShowContext] = useState(false);

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const outputRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
        }
    }, [sourceText]);

    // Update defaults if settings load late
    useEffect(() => {
        if (settings && !sourceText) {
            if (settings.preferredSourceLang.code !== sourceLang.code) setSourceLang(settings.preferredSourceLang);
            if (settings.preferredTargetLang.code !== targetLang.code) setTargetLang(settings.preferredTargetLang);
        }
    }, [settings]);

    const handleSwap = () => {
        setSourceLang(targetLang);
        setTargetLang(sourceLang);
        setSourceText(translatedText);
        setTranslatedText(sourceText);
    };

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                // Remove data URL prefix for Ollama
                const base64Data = base64String.split(',')[1];
                setSelectedImage(base64Data);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleDiscuss = () => {
        // Init chat with current context
        const selection = window.getSelection()?.toString() || '';

        navigate('/chat', {
            state: {
                sourceText,
                translatedText,
                selection,
                context // Pass the user notes as well
            }
        });
    };

    const handleTranslate = async () => {
        if (!sourceText.trim() && !selectedImage) return;

        setIsTranslating(true);
        setError(null);
        setTranslatedText('');

        try {
            const modelName = settings?.defaultModel || 'translategemma:4b';

            let currentText = '';
            await ollama.translate(
                sourceText,
                sourceLang,
                targetLang,
                modelName,
                (chunk) => {
                    currentText += chunk;
                    setTranslatedText(currentText);
                },
                selectedImage ? [selectedImage] : undefined,
                context
            );

            // Log translation session
            const sessionId = await createSession(sourceLang, targetLang);
            await addMessageToSession(sessionId, {
                id: crypto.randomUUID(),
                role: 'user',
                content: sourceText + (context ? `\n\n[Context: ${context}]` : ''),
                timestamp: Date.now(),
                images: selectedImage ? [selectedImage] : undefined
            });
            await addMessageToSession(sessionId, {
                id: crypto.randomUUID(),
                role: 'assistant',
                content: currentText,
                timestamp: Date.now()
            });

        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'Translation failed');
        } finally {
            setIsTranslating(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(translatedText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="max-w-6xl mx-auto p-4 md:p-8 h-full flex flex-col gap-6">
            {/* Header / Controls */}
            <div className="bg-card glass-panel rounded-2xl p-2 flex flex-col md:flex-row items-center gap-2 md:gap-4 shadow-sm w-full mx-auto md:w-fit relative z-20">
                <LanguageSelector value={sourceLang} onChange={setSourceLang} exclude={targetLang.code} />

                <button onClick={handleSwap} className="p-2 rounded-full hover:bg-accent text-muted-foreground transition-transform hover:rotate-180">
                    <ArrowRightLeft className="w-4 h-4" />
                </button>

                <LanguageSelector value={targetLang} onChange={setTargetLang} exclude={sourceLang.code} />
            </div>

            {/* Main Translation Area */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 h-full min-h-[400px]">
                {/* Input */}
                <div className="flex flex-col relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent rounded-2xl -z-10" />

                    {/* Context Toggle */}
                    <div className="absolute -top-10 left-0">
                        <button
                            onClick={() => setShowContext(!showContext)}
                            className={cn("text-xs flex items-center gap-1 px-3 py-1.5 rounded-full border transition-colors",
                                showContext ? "bg-primary/10 border-primary/20 text-primary" : "bg-card border-border text-muted-foreground hover:text-foreground")}
                        >
                            <Settings2 className="w-3 h-3" />
                            {showContext ? 'Hide Options' : 'Options / Context'}
                        </button>
                    </div>

                    {showContext && (
                        <div className="mb-4 animate-in slide-in-from-top-2">
                            <textarea
                                value={context}
                                onChange={(e) => setContext(e.target.value)}
                                placeholder="Add context or instructions (e.g., 'Make it formal', 'For a medical report')"
                                className="w-full p-3 rounded-xl bg-card border border-border/50 text-sm focus:ring-1 ring-primary/50 outline-none resize-none h-20"
                            />
                        </div>
                    )}

                    <textarea
                        ref={textareaRef}
                        value={sourceText}
                        onChange={(e) => setSourceText(e.target.value)}
                        placeholder="Enter text to translate..."
                        className="w-full h-full min-h-[300px] p-6 pb-20 pr-32 rounded-2xl bg-card/50 hover:bg-card/70 focus:bg-card/90 border border-transparent focus:border-primary/20 outline-none resize-none transition-all text-lg leading-relaxed shadow-sm scrollbar-hide"
                        spellCheck="false"
                    />

                    <div className="absolute top-4 right-4 flex gap-2">
                        {/* Image Upload */}
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept="image/*"
                            onChange={handleImageSelect}
                        />
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className={cn("p-2 rounded-lg transition-colors", selectedImage ? "bg-primary text-white" : "hover:bg-accent text-muted-foreground")}
                            title="Upload Image"
                        >
                            <img src="https://unpkg.com/lucide-static@latest/icons/image.svg" className={cn("w-5 h-5", selectedImage && "brightness-0 invert")} alt="upload" />
                        </button>

                        {(sourceText || selectedImage) && (
                            <button
                                onClick={() => { setSourceText(''); setTranslatedText(''); setSelectedImage(null); }}
                                className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        )}
                    </div>

                    {selectedImage && (
                        <div className="absolute bottom-20 left-6 right-6 h-20 bg-background/80 backdrop-blur rounded-lg border border-border p-2 flex items-center gap-4 animate-in slide-in-from-bottom-2">
                            <img src={`data:image/jpeg;base64,${selectedImage}`} className="h-full rounded-md object-cover aspect-square" alt="preview" />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">Image attached</p>
                                <button onClick={() => setSelectedImage(null)} className="text-xs text-destructive hover:underline">Remove</button>
                            </div>
                        </div>
                    )}

                    <div className="absolute bottom-4 right-4 flex gap-2">
                        <button
                            onClick={handleTranslate}
                            disabled={isTranslating || (!sourceText.trim() && !selectedImage)}
                            className={cn(
                                "flex items-center gap-2 px-6 py-3 rounded-xl font-semibold shadow-lg transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
                                isTranslating
                                    ? "bg-accent text-muted-foreground cursor-wait"
                                    : "bg-gradient-to-r from-primary to-emerald-600 text-white hover:shadow-primary/25"
                            )}
                        >
                            {isTranslating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                            {isTranslating ? 'Translating...' : 'Translate'}
                        </button>
                    </div>
                </div>

                {/* Output */}
                <div className="flex flex-col relative">
                    {/* Editable Text Area for Output */}
                    <textarea
                        ref={outputRef}
                        value={translatedText}
                        onChange={(e) => setTranslatedText(e.target.value)}
                        placeholder="Translation will appear here..."
                        readOnly={isTranslating}
                        className="w-full h-full min-h-[300px] p-6 pb-20 pr-32 rounded-2xl bg-accent/30 border border-border/50 text-lg leading-relaxed selection:bg-primary/20 focus:bg-card focus:border-primary/20 outline-none resize-none transition-all"
                    />

                    {error && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-destructive gap-3 bg-card/80 backdrop-blur-sm rounded-2xl z-10">
                            <AlertCircle className="w-8 h-8" />
                            <p>{error}</p>
                            <button onClick={handleTranslate} className="text-sm underline underline-offset-4 hover:text-destructive/80">Try Again</button>
                            <button onClick={() => setError(null)} className="absolute top-4 right-4"><X className="w-4 h-4" /></button>
                        </div>
                    )}

                    {!translatedText && !isTranslating && !error && (
                        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/30 pointer-events-none">
                            <span className="text-4xl font-serif italic opacity-20">Translation</span>
                        </div>
                    )}

                    {translatedText && !isTranslating && (
                        <div className="absolute top-4 right-4 flex gap-2">
                            <button
                                onClick={handleDiscuss}
                                className="p-2 rounded-lg bg-background/50 backdrop-blur border border-border/50 text-muted-foreground hover:text-primary hover:bg-background transition-colors shadow-sm flex items-center gap-2 px-3"
                                title="Discuss in Chat"
                            >
                                <MessageSquare className="w-4 h-4" />
                                <span className="text-xs font-medium">Discuss</span>
                            </button>
                            <button
                                onClick={copyToClipboard}
                                className="p-2 rounded-lg bg-background/50 backdrop-blur border border-border/50 text-muted-foreground hover:text-foreground hover:bg-background transition-colors shadow-sm"
                                title="Copy translation"
                            >
                                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {!models.length && (
                <div className="mx-auto w-full max-w-xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-600 dark:text-yellow-400 p-4 rounded-xl flex items-center gap-3 text-sm">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <p>No translation models detected. Please go to <strong>Settings</strong> to pull a model (e.g., <code>translategemma:4b</code>).</p>
                </div>
            )}
        </div>
    );
}
