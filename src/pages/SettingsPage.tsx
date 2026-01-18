import { useEffect, useState } from 'react';
import { useStore } from '../store';
import ModelManager from '../components/ModelManager';
import { Save, Settings2, RefreshCw } from 'lucide-react';
import { ollama } from '../services/ollama';

export default function SettingsPage() {
    const { settings, updateSettings } = useStore();

    // Local state for form to avoid constantly writing to DB on every keystroke
    const [formData, setFormData] = useState({
        ollamaUrl: '',
        userPurpose: '',
        theme: 'system',
    });

    const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
    const [connectionStatus, setConnectionStatus] = useState<boolean | null>(null);

    useEffect(() => {
        if (settings) {
            setFormData({
                ollamaUrl: settings.ollamaUrl,
                userPurpose: settings.userPurpose,
                theme: settings.theme as string,
            });
            checkConnection(settings.ollamaUrl);
            // Ensure we have latest models to show in dropdown
            useStore.getState().fetchModels();
        }
    }, [settings]);

    const checkConnection = async (url: string) => {
        try {
            // Just try to list models to see if it works
            const service = new (ollama.constructor as any)(url); // Create temp instance or just use existing if updated
            await service.listModels();
            setConnectionStatus(true);
        } catch (e) {
            setConnectionStatus(false);
        }
    };

    const handleSave = async () => {
        setStatus('saving');
        await updateSettings({
            ollamaUrl: formData.ollamaUrl,
            userPurpose: formData.userPurpose,
            theme: formData.theme as 'light' | 'dark' | 'system',
        });
        await checkConnection(formData.ollamaUrl);
        setStatus('saved');
        setTimeout(() => setStatus('idle'), 2000);
    };

    return (
        <div className="max-w-5xl mx-auto p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="mb-8">
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-700">Settings</h1>
                <p className="text-muted-foreground mt-2">Configure your AI translation experience.</p>
            </header>

            <div className="grid gap-8 lg:grid-cols-[1fr_350px]">
                <div className="space-y-8">
                    {/* Connection Settings */}
                    <section className="bg-card glass-panel rounded-xl p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold flex items-center gap-2">
                                <Settings2 className="w-5 h-5 text-primary" />
                                Connections
                            </h2>
                            <div className="flex items-center gap-2 text-sm">
                                Status:
                                <span className={`flex items-center gap-1.5 font-medium ${connectionStatus ? 'text-green-500' : 'text-red-500'}`}>
                                    <span className={`w-2 h-2 rounded-full ${connectionStatus ? 'bg-green-500' : 'bg-red-500'}`} />
                                    {connectionStatus === null ? 'Checking...' : connectionStatus ? 'Connected' : 'Disconnected'}
                                </span>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Ollama URL</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={formData.ollamaUrl}
                                    onChange={(e) => setFormData({ ...formData, ollamaUrl: e.target.value })}
                                    className="flex-1 px-4 py-2 rounded-lg bg-background border border-input focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                                    placeholder="http://localhost:11434"
                                />
                                <button
                                    onClick={() => checkConnection(formData.ollamaUrl)}
                                    className="p-2 rounded-lg border border-input hover:bg-accent text-muted-foreground"
                                    title="Test Connection"
                                >
                                    <RefreshCw className="w-5 h-5" />
                                </button>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Ensure Ollama is running with <code className="bg-accent px-1 py-0.5 rounded text-primary">OLLAMA_ORIGINS="*"</code>
                            </p>
                        </div>
                    </section>

                    {/* Models */}
                    <ModelManager />
                </div>

                <div className="space-y-8">
                    {/* Preferences */}
                    <section className="bg-card glass-panel rounded-xl p-6 space-y-6">
                        <h2 className="text-xl font-semibold">Preferences</h2>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Theme</label>
                            <select
                                value={formData.theme}
                                onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                                className="w-full px-4 py-2 rounded-lg bg-background border border-input focus:ring-2 focus:ring-primary outline-none"
                            >
                                <option value="system">System Default</option>
                                <option value="light">Light</option>
                                <option value="dark">Dark</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">About You</label>
                            <textarea
                                value={formData.userPurpose}
                                onChange={(e) => setFormData({ ...formData, userPurpose: e.target.value })}
                                className="w-full px-4 py-2 rounded-lg bg-background border border-input focus:ring-2 focus:ring-primary outline-none resize-none h-32"
                                placeholder="I am a software engineer translating documentation..."
                            />
                            <p className="text-xs text-muted-foreground">
                                Provides context to the AI for better translations.
                            </p>
                        </div>

                        <button
                            onClick={handleSave}
                            disabled={status === 'saving'}
                            className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-emerald-600 transition-colors flex items-center justify-center gap-2"
                        >
                            {status === 'saving' ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            {status === 'saved' ? 'Saved' : 'Save Settings'}
                        </button>
                    </section>
                </div>
            </div>
        </div>
    );
}
