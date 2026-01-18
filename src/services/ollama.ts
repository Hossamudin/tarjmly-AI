import type { TranslationModel, Language } from '../types';

const DEFAULT_OLLAMA_URL = 'http://localhost:11434';

export class OllamaService {
    private baseUrl: string;

    constructor(baseUrl: string = DEFAULT_OLLAMA_URL) {
        this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
    }

    setBaseUrl(url: string) {
        this.baseUrl = url.replace(/\/$/, '');
    }

    private async fetch(endpoint: string, options?: RequestInit) {
        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`, options);
            if (!response.ok) {
                throw new Error(`Ollama API Error: ${response.statusText}`);
            }
            return response;
        } catch (error) {
            console.error('Ollama connection failed:', error);
            throw error;
        }
    }

    async listModels(): Promise<TranslationModel[]> {
        try {
            const response = await this.fetch('/api/tags');
            const data = await response.json();
            return data.models || [];
        } catch (e) {
            console.error('Error listing models:', e);
            return [];
        }
    }

    async pullModel(modelName: string): Promise<ReadableStream<Uint8Array> | null> {
        const response = await this.fetch('/api/pull', {
            method: 'POST',
            body: JSON.stringify({ name: modelName }),
        });
        return response.body;
    }

    async translate(
        text: string,
        sourceLang: Language,
        targetLang: Language,
        model: string,
        onStream?: (chunk: string) => void,
        images?: string[],
        context?: string
    ): Promise<string> {
        let systemInstruction = `You are a professional ${sourceLang.name} (${sourceLang.code}) to ${targetLang.name} (${targetLang.code}) translator. Your goal is to accurately convey the meaning and nuances of the original ${sourceLang.name} text while adhering to ${targetLang.name} grammar, vocabulary, and cultural sensitivities.`;

        if (context) {
            systemInstruction += `\n\nAdditional Context/Instructions from user:\n${context}`;
        }

        systemInstruction += `\n\nProduce only the ${targetLang.name} translation, without any additional explanations or commentary.`;

        const prompt = `${systemInstruction}\n\nPlease translate the following ${sourceLang.name} text into ${targetLang.name}:\n\n${text}`;

        const messages = [{
            role: 'user',
            content: prompt,
            images: images // Optional images
        }];

        // Reuse chat logic
        return this.chat(messages, model, onStream);
    }

    async chat(
        messages: { role: string; content: string; images?: string[] }[],
        model: string,
        onStream?: (chunk: string) => void
    ): Promise<string> {
        const response = await this.fetch('/api/chat', {
            method: 'POST',
            body: JSON.stringify({
                model,
                messages,
                stream: !!onStream,
            }),
        });

        if (onStream && response.body) {
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let fullText = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split('\\n');
                for (const line of lines) {
                    if (!line.trim()) continue;
                    try {
                        const json = JSON.parse(line);
                        if (json.message?.content) {
                            onStream(json.message.content);
                            fullText += json.message.content;
                        }
                    } catch (e) {
                        console.error('Error parsing JSON chunk', e);
                    }
                }
            }
            return fullText;
        } else {
            const data = await response.json();
            return data.message.content;
        }
    }
}

export const ollama = new OllamaService();
