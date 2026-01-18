import React, { useState } from 'react';
import { useStore } from '../store';
import { ollama } from '../services/ollama';
import { Download, Loader2, Database } from 'lucide-react';
import { cn } from '../lib/utils';

export default function ModelManager() {
    const { models, fetchModels } = useStore();
    const [pullModelName, setPullModelName] = useState('');
    const [isPulling, setIsPulling] = useState(false);
    const [progress, setProgress] = useState<string>('');
    const [error, setError] = useState<string | null>(null);

    const handlePullObj = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!pullModelName) return;

        setIsPulling(true);
        setProgress('Starting download...');
        setError(null);

        try {
            const stream = await ollama.pullModel(pullModelName);
            if (stream) {
                const reader = stream.getReader();
                const decoder = new TextDecoder();

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    const chunk = decoder.decode(value, { stream: true });
                    const lines = chunk.split('\n');
                    for (const line of lines) {
                        if (!line.trim()) continue;
                        try {
                            const json = JSON.parse(line);
                            if (json.status) {
                                setProgress(`${json.status} ${json.completed ? `(${Math.round((json.completed / json.total) * 100)}%)` : ''}`);
                            }
                        } catch (e) {
                            // ignore json parse errors
                        }
                    }
                }
            }
            await fetchModels();
            setPullModelName('');
            setProgress('Completed!');
            setTimeout(() => setProgress(''), 3000);
        } catch (err) {
            setError('Failed to pull model. Make sure Ollama is running and accessible.');
            console.error(err);
        } finally {
            setIsPulling(false);
        }
    };

    const recommendedModels = [
        'translategemma:4b',
        'translategemma:12b',
        'gemma:2b',
        'llama3',
    ];

    return (
        <div className="space-y-6">
            <div className="bg-card glass-panel rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Database className="w-5 h-5 text-primary" />
                    Installed Models
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {models.map((model) => (
                        <div key={model.digest} className="p-4 rounded-lg border border-border bg-accent/30 flex flex-col justify-between group">
                            <div>
                                <div className="font-medium text-foreground truncate" title={model.name}>{model.name}</div>
                                <div className="text-xs text-muted-foreground mt-1">
                                    {model.size ? (Number(model.size) / 1024 / 1024 / 1024).toFixed(2) + ' GB' : 'Unknown Size'}
                                </div>
                                <div className="text-xs text-muted-foreground mt-0.5 font-mono opacity-70">
                                    {model.digest.substring(0, 12)}...
                                </div>
                            </div>
                            {/* Add delete button later if API supports it comfortably */}
                        </div>
                    ))}
                    {models.length === 0 && (
                        <div className="col-span-full py-8 text-center text-muted-foreground">
                            No models found. Please pull a model below.
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-card glass-panel rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Download className="w-5 h-5 text-primary" />
                    Pull New Model
                </h3>

                <div className="mb-4">
                    <p className="text-sm text-muted-foreground mb-2">Recommended Models:</p>
                    <div className="flex flex-wrap gap-2">
                        {recommendedModels.map(m => (
                            <button
                                key={m}
                                onClick={() => setPullModelName(m)}
                                className={cn(
                                    "px-3 py-1 rounded-full text-xs border transition-colors",
                                    pullModelName === m
                                        ? "bg-primary text-white border-primary"
                                        : "border-border hover:border-primary/50 text-foreground"
                                )}
                            >
                                {m}
                            </button>
                        ))}
                    </div>
                </div>

                <form onSubmit={handlePullObj} className="flex gap-4 items-end">
                    <div className="flex-1 space-y-2">
                        <label className="text-sm font-medium">Model Name</label>
                        <input
                            type="text"
                            value={pullModelName}
                            onChange={(e) => setPullModelName(e.target.value)}
                            placeholder="e.g. translategemma:4b"
                            className="w-full px-4 py-2 rounded-lg bg-background border border-input focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                            disabled={isPulling}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isPulling || !pullModelName}
                        className="px-6 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 h-[42px]"
                    >
                        {isPulling ? <Loader2 className="animate-spin w-4 h-4" /> : <Download className="w-4 h-4" />}
                        {isPulling ? 'Pulling...' : 'Pull'}
                    </button>
                </form>

                {progress && (
                    <div className="mt-4 p-3 bg-accent/50 rounded-lg text-sm font-mono text-muted-foreground animate-in fade-in slide-in-from-top-2">
                        {progress}
                    </div>
                )}

                {error && (
                    <div className="mt-4 p-3 bg-destructive/10 text-destructive rounded-lg text-sm border border-destructive/20 animate-in fade-in slide-in-from-top-2">
                        {error}
                    </div>
                )}
            </div>
        </div>
    );
}
