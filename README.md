# Português BR 🇧🇷

A Portuguese learning app for Spanish speakers. Learn Brazilian Portuguese through immersion, cognates, and real colloquial expressions.

[![Next.js](https://img.shields.io/badge/Next.js-14-000?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178c6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3.11-3776ab?style=flat&logo=python)](https://www.python.org/)

🇪🇸 [Read in Spanish](README.es.md)

## Features

- 📚 **300 Words** in 10 progressive levels
- 🎯 **Cognates** - Leverage Spanish-Portuguese similarities  
- 🗣️ **Real Phrases** - Colloquial Brazilian Portuguese
- 🔊 **TTS Audio** - Kokoro text-to-speech
- 📱 **Offline Support** - Works without internet
- 🇧🇷 **Brazilian Flag UI** - Green, yellow, blue theme
- 📖 **Spanish Pronunciations** - Phonetic guides
- 🔄 **Progress Tracking** - Streaks and level completion
- 🔁 **Spaced Repetition** - Daily review of learned words, scheduled by how well you remember them
- ⌨️ **Keyboard Shortcuts** - Space flip · ←/→ navigate · Enter mark learned · P play · Esc back
- 📚 **Swagger API** - Interactive TTS documentation

## Quick Start

### Option 1: Using Scripts (Recommended)

```bash
# Clone the repo
git clone <repository-url>
cd portugues-br

# Run setup script (installs everything)
./setup.sh

# Run both frontend and backend
./run.sh
```

### Option 2: Manual Setup

```bash
# Clone the repo
git clone <repository-url>
cd portugues-br

# Install frontend dependencies
npm install

# Start frontend (in one terminal)
npm run dev

# Start backend for audio (in another terminal)
cd backend
pip install -r requirements.txt
python main.py
```

Then open:
- **App:** http://localhost:3000
- **Swagger Docs:** http://localhost:8000/docs

If the backend runs somewhere else, set `NEXT_PUBLIC_TTS_URL` (e.g. in `.env.local`). When the backend is unreachable, the app falls back to the browser's built-in voice.

---

## Prerequisites

### Frontend (Required)
- Node.js 18+ 
- npm or yarn

### Backend (Optional - for audio)
- Python 3.10+
- pip

---

## Installation

### 1. Frontend

```bash
# Navigate to project
cd portugues-br

# Install dependencies
npm install

# Optional: Install additional packages used in the app
npm install zustand idb
```

### 2. Backend (for audio)

```bash
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate on Mac/Linux
source venv/bin/activate

# Activate on Windows
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### Clean Up (Reset to Fresh State)

```bash
# Remove virtual environment, node_modules, and build files
rm -rf backend/venv node_modules .next .turbo .eslintcache
```

---

## Running the Application

### Start Frontend

```bash
cd portugues-br
npm run dev
```

The app will be available at **http://localhost:3000**

### Start Backend (for audio)

```bash
cd backend

# Activate virtual environment if you created one
source venv/bin/activate

# Run the server
python main.py
```

The API will be available at **http://localhost:8000**

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc
- **Health Check:** http://localhost:8000/health

---

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/tts` | GET | Generate audio from text |
| `/voices` | GET | Get available voices |
| `/health` | GET | Health check |

### Example: Generate Audio

```bash
curl "http://localhost:8000/tts?text=Ola%20mundo&voice=pf_dora" -o hello.wav
```

---

## Project Structure

```
portugues-br/
├── src/
│   ├── app/               # Next.js pages
│   │   ├── page.tsx       # Main app component
│   │   ├── layout.tsx     # Root layout
│   │   └── globals.css    # Styles
│   ├── components/         # React components
│   ├── data/
│   │   └── words.ts       # 300 words data
│   ├── lib/
│   │   ├── types.ts       # TypeScript interfaces
│   │   ├── db.ts          # IndexedDB operations
│   │   └── pronunciation.ts  # Spanish pronunciations
│   └── store/
│       └── useAppStore.ts # Zustand state management
├── backend/
│   ├── main.py            # FastAPI server
│   └── requirements.txt   # Python dependencies
└── docs/
    └── index.html         # Architecture documentation
```

---

## Development

### Running in Development Mode

```bash
# Terminal 1: Frontend with hot reload
npm run dev

# Terminal 2: Backend
cd backend
python main.py
```

### Building for Production

```bash
# Frontend build
npm run build

# Output will be in .next/ folder
```

---

## Technologies Used

### Frontend
- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **IndexedDB (idb)** - Local storage

### Backend
- **FastAPI** - Python web framework
- **Kokoro** - Text-to-speech engine
- **Uvicorn** - ASGI server

---

## Architecture

See [docs/index.html](docs/index.html) for detailed architecture diagrams and documentation.

---

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## License

MIT

---

## Credits

- **Kokoro TTS** - https://github.com/hexgrad/kokoro
- **Brazilian Portuguese Phrases** - Colloquial expressions
- **Spanish Cognates** - Spanish-Portuguese word mapping

---

## Built with OpenCode

This app was developed with the help of [OpenCode](https://opencode.ai), an open-source AI coding assistant.

---

## Support

For issues or questions, please open a GitHub issue.