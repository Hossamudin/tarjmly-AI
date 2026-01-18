import { create } from 'zustand';
import type { AppSettings, TranslationSession, TranslationModel, Language } from '../types';
import { db } from '../services/db';
import { ollama } from '../services/ollama';

interface AppState {
    // Settings
    settings: AppSettings | null;
    loadSettings: () => Promise<void>;
    updateSettings: (settings: Partial<AppSettings>) => Promise<void>;

    // Models
    models: TranslationModel[];
    fetchModels: () => Promise<void>;

    // Sessions
    sessions: TranslationSession[];
    currentSession: TranslationSession | null;
    loadSessions: () => Promise<void>;
    createSession: (source: Language, target: Language) => Promise<string>;
    selectSession: (id: string) => Promise<void>;
    addMessageToSession: (sessionId: string, message: any) => Promise<void>; // Type properly in implementation
    deleteSession: (id: string) => Promise<void>;

    // UI State
    isSidebarOpen: boolean;
    toggleSidebar: () => void;
}

export const useStore = create<AppState>((set, get) => ({
    settings: null,
    models: [],
    sessions: [],
    currentSession: null,
    isSidebarOpen: true,

    loadSettings: async () => {
        const settings = await db.getSettings();
        // Update Ollama service URL if it's different
        if (settings.ollamaUrl) {
            ollama.setBaseUrl(settings.ollamaUrl);
        }
        set({ settings });
    },

    updateSettings: async (newSettings) => {
        const currentResults = get().settings;
        if (!currentResults) return;

        const updated = { ...currentResults, ...newSettings };
        await db.saveSettings(updated);

        // Side effects
        if (newSettings.ollamaUrl) {
            ollama.setBaseUrl(newSettings.ollamaUrl);
        }

        set({ settings: updated });
    },

    fetchModels: async () => {
        try {
            const models = await ollama.listModels();
            set({ models });

            // Auto-select a valid model if current default is missing
            const { settings, updateSettings } = get();
            if (settings && models.length > 0) {
                const currentModelExists = models.some(m => m.name === settings.defaultModel);
                if (!currentModelExists) {
                    // Prefer 'gemma' or 'llama' if available, otherwise first one
                    const startModel = models.find(m => m.name.includes('gemma')) ||
                        models.find(m => m.name.includes('llama')) ||
                        models[0];

                    await updateSettings({ defaultModel: startModel.name });
                }
            }
        } catch (e) {
            console.error('Failed to fetch models:', e);
        }
    },

    loadSessions: async () => {
        const sessions = await db.getAllSessions();
        set({ sessions });
    },

    createSession: async (source, target) => {
        const newSession: TranslationSession = {
            id: crypto.randomUUID(),
            sourceLang: source,
            targetLang: target,
            messages: [],
            createdAt: Date.now(),
            updatedAt: Date.now(),
            title: 'New Translation',
        };

        await db.saveSession(newSession);
        const sessions = await db.getAllSessions();
        set({ sessions, currentSession: newSession });
        return newSession.id;
    },

    selectSession: async (id) => {
        const session = await db.getSession(id);
        if (session) {
            set({ currentSession: session });
        }
    },

    addMessageToSession: async (sessionId, message) => {
        const { sessions } = get();

        // function to update a specific session
        const updateLocalSession = (s: TranslationSession) => ({
            ...s,
            messages: [...s.messages, message],
            updatedAt: Date.now(),
        });

        // Update in DB
        const sessionToUpdate = sessions.find(s => s.id === sessionId); // or fetch from DB to be safe
        if (sessionToUpdate) {
            const updated = updateLocalSession(sessionToUpdate);
            await db.saveSession(updated);

            // Update Store
            set(state => ({
                sessions: state.sessions.map(s => s.id === sessionId ? updated : s),
                currentSession: state.currentSession?.id === sessionId ? updated : state.currentSession,
            }));
        }
    },

    deleteSession: async (id) => {
        await db.deleteSession(id);
        const { sessions, currentSession } = get();
        const newSessions = sessions.filter(s => s.id !== id);
        set({
            sessions: newSessions,
            currentSession: currentSession?.id === id ? null : currentSession
        });
    },

    toggleSidebar: () => set(state => ({ isSidebarOpen: !state.isSidebarOpen })),
}));
