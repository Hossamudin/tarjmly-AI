# Product Requirements Document (PRD)
## Tarjmly AI - Privacy-First AI Translation Platform

**Version:** 1.0  
**Last Updated:** January 2026  
**Product Owner:** Hossamudin Hassan  
**Status:** Active Development

---

## 1. Executive Summary

### 1.1 Product Vision
Tarjmly AI is a privacy-focused, AI-powered translation and chat application that empowers users to translate text and images locally without compromising their data privacy. By leveraging local LLM inference via Ollama, users maintain complete control over their data while accessing state-of-the-art translation capabilities.

### 1.2 Problem Statement
Current translation solutions either:
- Send sensitive data to cloud services, compromising privacy
- Lack context-awareness and customization options
- Don't support iterative refinement of translations
- Require internet connectivity for basic functionality

### 1.3 Solution
A desktop web application that:
- Runs entirely on the user's machine using local AI models
- Provides context-aware translations with customizable parameters
- Enables iterative refinement through integrated chat
- Supports 100+ language variants including regional dialects
- Works offline after initial setup

---

## 2. Target Users

### 2.1 Primary Personas

**Persona 1: Privacy-Conscious Professional**
- **Role:** Translator, Legal Professional, Healthcare Worker
- **Needs:** Translate sensitive documents without cloud exposure
- **Pain Points:** Cannot use cloud services due to compliance/privacy concerns
- **Goals:** Accurate translations with full data control

**Persona 2: Multilingual Content Creator**
- **Role:** Writer, Blogger, Social Media Manager
- **Needs:** Quick, context-aware translations with tone control
- **Pain Points:** Generic translations lack nuance and cultural context
- **Goals:** Maintain brand voice across languages

**Persona 3: Language Learner**
- **Role:** Student, Self-Learner
- **Needs:** Interactive translation with explanations
- **Pain Points:** Static translations don't help understanding
- **Goals:** Learn through conversation and context

---

## 3. Core Features

### 3.1 Translation Engine

#### 3.1.1 Text Translation
**Priority:** P0 (Must Have)

**Requirements:**
- Support 100+ language variants (e.g., ar-EG, en-US, fr-CA)
- Real-time streaming translation output
- Editable translation results
- Context/notes input for style guidance (formal, medical, casual, etc.)
- Copy to clipboard functionality
- Session persistence in local storage

**User Story:**
> As a translator, I want to provide context notes like "medical terminology" so that the AI produces domain-appropriate translations.

#### 3.1.2 Image Translation
**Priority:** P1 (Should Have)

**Requirements:**
- Support common image formats (PNG, JPG, WEBP)
- OCR + translation in single workflow
- Image preview before processing
- Base64 encoding for Ollama compatibility

**User Story:**
> As a traveler, I want to upload photos of signs or menus to get instant translations.

### 3.2 Contextual Chat Interface

#### 3.2.1 Discussion Mode
**Priority:** P0 (Must Have)

**Requirements:**
- One-click handoff from translation to chat
- Pre-populated context (source text, translation, user notes)
- Streaming response generation
- Message history persistence
- Model selection dropdown

**User Story:**
> As a content creator, I want to refine my translation by discussing specific phrases with the AI.

#### 3.2.2 Text Selection Enhancement
**Priority:** P1 (Should Have)

**Requirements:**
- Highlight any text in chat to trigger "Ask AI" popup
- Auto-populate input with selected text and context
- Smooth animations and visual feedback

**User Story:**
> As a language learner, I want to highlight confusing parts of a translation to ask for clarification.

### 3.3 History & Session Management

#### 3.3.1 Session Persistence
**Priority:** P0 (Must Have)

**Requirements:**
- Auto-save all translations and chats to IndexedDB
- Searchable history interface
- Resume any previous session
- Display metadata (timestamp, languages, model used)

**User Story:**
> As a professional translator, I want to review my past work to maintain consistency.

### 3.4 Settings & Model Management

#### 3.4.1 Model Manager
**Priority:** P0 (Must Have)

**Requirements:**
- List available Ollama models
- Pull new models directly from UI
- Display download progress
- Set default model for translations
- Configure default source/target languages

**User Story:**
> As a power user, I want to download and switch between different AI models (Gemma, Llama, etc.) based on my needs.

---

## 4. Technical Architecture

### 4.1 Technology Stack

**Frontend:**
- React 19 + TypeScript
- Vite (build tool)
- TailwindCSS 4 (styling)
- Zustand (state management)
- React Router 7 (navigation)
- Framer Motion (animations)

**Backend/AI:**
- Ollama (local LLM inference)
- Supported models: Gemma 2, Llama 3, TranslateGemma

**Storage:**
- IndexedDB via `idb-keyval` (sessions, settings, history)

### 4.2 System Requirements

**User Machine:**
- Node.js 18+
- Ollama installed and running
- 8GB+ RAM (for model inference)
- Modern browser (Chrome, Firefox, Edge, Safari)

**Network:**
- Internet required for initial model downloads
- Offline operation after setup

### 4.3 Data Flow

```
User Input → React UI → Ollama API (localhost:11434) → Streaming Response → UI Update → IndexedDB Storage
```

### 4.4 Security & Privacy

**Privacy Principles:**
- Zero cloud data transmission
- All processing happens locally
- No telemetry or analytics
- User data never leaves their machine

**CORS Configuration:**
- Ollama must allow `OLLAMA_ORIGINS="*"` for browser access

---

## 5. User Experience

### 5.1 UI/UX Principles

1. **Clarity:** Clean, uncluttered interface with clear visual hierarchy
2. **Responsiveness:** Real-time feedback for all actions
3. **Accessibility:** Keyboard navigation, screen reader support
4. **Aesthetics:** Modern glassmorphism design with smooth animations

### 5.2 Key User Flows

**Flow 1: Basic Translation**
1. User selects source/target languages
2. Enters text or uploads image
3. (Optional) Adds context notes
4. Clicks "Translate"
5. Views streaming result
6. Edits if needed
7. Copies final translation

**Flow 2: Iterative Refinement**
1. User completes basic translation
2. Clicks "Discuss" button
3. Navigates to Chat with pre-filled context
4. Asks follow-up questions
5. AI refines translation based on conversation
6. User copies improved result

**Flow 3: Model Management**
1. User navigates to Settings
2. Views available models
3. Selects new model to download
4. Monitors download progress
5. Sets as default model
6. Returns to translation

---

## 6. Success Metrics

### 6.1 Key Performance Indicators (KPIs)

**User Engagement:**
- Daily active users
- Average session duration
- Translations per session
- Chat interactions per translation

**Quality Metrics:**
- Translation edit rate (% of translations manually edited)
- "Discuss" feature usage rate
- Model download completion rate

**Technical Performance:**
- Translation latency (time to first token)
- UI responsiveness (< 100ms for interactions)
- Error rate (< 1% failed translations)

---

## 7. Future Roadmap

### 7.1 Phase 2 Features (Q2 2026)

- **Batch Translation:** Upload multiple files for processing
- **Translation Memory:** Suggest previously translated phrases
- **Custom Glossaries:** User-defined term translations
- **Export Options:** PDF, DOCX, TXT export formats

### 7.2 Phase 3 Features (Q3 2026)

- **Voice Input/Output:** Speech-to-text and text-to-speech
- **Collaborative Mode:** Share sessions with team members
- **API Access:** Programmatic access for developers
- **Mobile App:** iOS/Android native applications

---

## 8. Constraints & Assumptions

### 8.1 Constraints
- Requires local Ollama installation (not web-only)
- Limited by user's hardware capabilities
- Model quality depends on Ollama's available models

### 8.2 Assumptions
- Users have technical capability to install Ollama
- Users prioritize privacy over convenience
- Local inference is acceptable despite slower speeds than cloud

---

## 9. Open Questions

1. Should we support custom model fine-tuning?
2. How to handle very large documents (>10k words)?
3. Should we add a "community models" marketplace?
4. What's the optimal default model for general use?

---

## 10. Appendix

### 10.1 Glossary

- **Ollama:** Local LLM inference engine
- **IndexedDB:** Browser-based NoSQL database
- **Streaming:** Real-time token-by-token response generation
- **Context:** User-provided instructions to guide translation style

### 10.2 References

- [Ollama Documentation](https://ollama.com/docs)
- [React 19 Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [GitHub Repository](https://github.com/Hossamudin/tarjmly-AI)
