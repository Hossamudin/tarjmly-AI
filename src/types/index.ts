export interface Language {
  code: string;
  name: string;
}

export interface TranslationModel {
  name: string;
  size: string;
  digest: string;
  details?: {
    family: string;
    families: string[];
    parameter_size: string;
    quantization_level: string;
  };
}

export interface TranslationSession {
  id: string;
  sourceLang: Language;
  targetLang: Language;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  title?: string; // Auto-generated or custom
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  images?: string[]; // base64 encoded
}

export interface AppSettings {
  ollamaUrl: string; // e.g., http://localhost:11434
  defaultModel: string;
  userPurpose: string; // "About them" for personalization if needed
  preferredSourceLang: Language;
  preferredTargetLang: Language;
  theme: 'light' | 'dark' | 'system';
}
