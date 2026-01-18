import { get, set, keys, del } from 'idb-keyval';
import type { AppSettings, TranslationSession } from '../types';

const SETTINGS_KEY = 'tarjmly_settings';
const SESSIONS_PREFIX = 'session_';

// Default Settings
const DEFAULT_SETTINGS: AppSettings = {
    ollamaUrl: 'http://localhost:11434',
    defaultModel: 'translategemma:4b',
    userPurpose: '',
    preferredSourceLang: { code: 'en', name: 'English' },
    preferredTargetLang: { code: 'ar', name: 'Arabic' },
    theme: 'system',
};

export const db = {
    // Settings
    async getSettings(): Promise<AppSettings> {
        const settings = await get<AppSettings>(SETTINGS_KEY);
        return { ...DEFAULT_SETTINGS, ...settings };
    },

    async saveSettings(settings: AppSettings): Promise<void> {
        await set(SETTINGS_KEY, settings);
    },

    // Sessions
    async saveSession(session: TranslationSession): Promise<void> {
        await set(`${SESSIONS_PREFIX}${session.id}`, session);
    },

    async getSession(id: string): Promise<TranslationSession | undefined> {
        return get<TranslationSession>(`${SESSIONS_PREFIX}${id}`);
    },

    async deleteSession(id: string): Promise<void> {
        await del(`${SESSIONS_PREFIX}${id}`);
    },

    async getAllSessions(): Promise<TranslationSession[]> {
        const allKeys = await keys();
        const sessionKeys = allKeys.filter((k) => typeof k === 'string' && k.startsWith(SESSIONS_PREFIX));

        // Fetch all sessions in parallel
        const sessions = await Promise.all(
            sessionKeys.map((k) => get<TranslationSession>(k))
        );

        // Filter out undefined and sort by createdAt desc
        return sessions
            .filter((s): s is TranslationSession => !!s)
            .sort((a, b) => b.createdAt - a.createdAt);
    },

    async updateSessionTitle(id: string, title: string): Promise<void> {
        const session = await get<TranslationSession>(`${SESSIONS_PREFIX}${id}`);
        if (session) {
            const updated = { ...session, title, updatedAt: Date.now() };
            await set(`${SESSIONS_PREFIX}${id}`, updated);
        }
    }
};
