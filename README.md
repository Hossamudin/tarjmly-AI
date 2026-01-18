# Tarjmly AI 🌍✨

A privacy-focused, feature-rich AI translation and chat application built with React, Vite, and Ollama. Translate text and images locally, refine results with context-aware chat, and manage your history—all without sending data to the cloud.

![Tarjmly Demo](Images/demo-translate.png)

## Features

- **Advanced Translation**: 
  - Supports 100+ language variants (e.g., Arabic (Egypt), English (US)).
  - **Context-Aware**: Add notes (e.g., "Formal", "Medical") to guide the translation style.
  - **Editable Output**: Directly edit and copy the translated result.
  - **Image Translation**: Upload images to translate text embedded within them.
- **Contextual Chat ("Discuss")**:
  - Seamlessly hand off translations to a chat session.
  - **Select-to-Discuss**: Highlight any text in the chat to instantly ask follow-up questions.
  - Rich text constraints and visual feedback.
- **Local Privacy**:
  - Powered by [Ollama](https://ollama.com/) running locally on your machine.
  - All history and settings stored in your browser (IndexedDB).
- **Customizable**: Choose your preferred AI models (Gemma 2, Llama 3, etc.) and download them directly from the app.

## Prerequisites

1.  **Node.js**: Install from [nodejs.org](https://nodejs.org/).
2.  **Ollama**: Install from [ollama.com](https://ollama.com/).
    - Make sure Ollama is running (`ollama serve`).
    - *Note*: You may need to configure Ollama to allow cross-origin requests by setting `OLLAMA_ORIGINS="*"` in your environment.

## Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/Hossamudin/tarjmly-AI.git
    cd tarjmly-AI
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Start the development server:
    ```bash
    npm run dev
    ```

4.  Open your browser at `http://localhost:5173`.

## How to Use

### 1. Translate Tab
The core of the application. Select your languages, enter text (or upload an image), and add optional context notes.
- **Top Bar**: Language selectors.
- **Input**: Text area + Image upload button.
- **Output**: Editable result + "Discuss" button to refine in Chat.

![Translation Interface](Images/demo-translate.png)

### 2. Chat Tab
Refine your translations or have general conversations.
- **Context Hand-off**: If you clicked "Discuss" on the translation page, your text and context are pre-filled here.
- **Selection Menu**: Highlight any text in a message to see the "Ask AI" button for quick follow-ups.

![Chat Interface](Images/demo-chat.png)

### 3. History Tab
View your past translations and chat sessions.
- **Searchable**: Quickly find past work.
- **Resume**: Click any item to restore that session.

![History Interface](Images/demo-history.png)

### 4. Settings Tab
Manage your AI models and application preferences.
- **Model Manager**: Pull new models (e.g., `gemma2`, `llama3`) directly from Ollama.
- **Defaults**: Set your preferred default languages and model.

![Settings Interface](Images/demo-settings.png)

## License
MIT
