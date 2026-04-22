# MinuteForge ⚒️ - Industrial Meeting Intelligence

**Team Name:** CODE COPS  
**Project Name:** MinuteForge

## 🚀 Overview
MinuteForge is a high-fidelity, industrial-grade SaaS product designed to harden meeting transcripts and recordings into corporate-ready actionable intelligence. It eliminates backend dependencies by using a 100% serverless, Groq-powered architecture.

## ✨ Key Features
- **Instant Transcription:** Powered by Whisper Large V3 on Groq for ultra-fast audio-to-text.
- **Decision DNA:** Comprehensive rationale extraction for every decision made in a meeting.
- **Scope of Work (SoW) Generation:** Automatic creation of professional project documentation.
- **FORGE AI Assistant:** Context-aware chat to query meeting specifics instantly.
- **Multi-Format Export:** Export intelligence to PDF, PPTX, or professional Email/Slack drafts.
- **In-Browser Processing:** Uses FFmpeg WebAssembly for local audio manipulation and chunking.

## 🛠️ Tech Stack
- **Frontend:** React 19 + TypeScript + Vite
- **AI/LLM:** Groq (Llama 3.3 70B & Whisper Large V3)
- **Utilities:** FFmpeg.wasm, Lucide React, Supabase
- **Styling:** Industrial Navy Theme (Vanilla CSS)

## 📦 Installation & Setup

1. **Clone the project**
   ```bash
   git clone <repo-url>
   cd MINUTEFORGE
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   Create a `.env.local` file with:
   ```env
   VITE_GROQ_API_KEY=your_groq_api_key
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```

5. **Build for Production**
   ```bash
   npm run build
   ```

---
Built with ⚡ by **CODE COPS** for Technothon 4.0.
