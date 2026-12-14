# Português BR - Complete Architecture Documentation

This document provides a comprehensive technical overview of the Portuguese learning application, designed to help Spanish speakers learn Brazilian Portuguese through immersion, cognates, and practical phrases.

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Data Structures](#2-data-structures)
3. [State Management](#3-state-management)
4. [Storage System](#4-storage-system)
5. [Audio System](#5-audio-system)
6. [User Flows](#6-user-flows)
7. [Component Architecture](#7-component-architecture)
8. [Technology Stack](#8-technology-stack)

---

## 1. System Overview

### High-Level Architecture

```mermaid
flowchart TB
    subgraph Client["CLIENT - Browser (Next.js)"]
        direction TB
        
        subgraph FrontendApp["Frontend Application"]
            UI["React UI Components<br/>Pages & Views"]
            State["Zustand State<br/>Management"]
            Audio["Audio Player<br/>Web Audio API"]
        end
        
        subgraph LocalStorage["Local Storage (IndexedDB)"]
            DB[("IndexedDB<br/>portuguese-br-db")]
            WordsStore["words<br/>ObjectStore"]
            ProgressStore["progress<br/>ObjectStore"]
            AudioStore["audio cache<br/>ObjectStore"]
        end
    end
    
    subgraph Server["SERVER - Python Backend"]
        direction TB
        
        FastAPI["FastAPI Server<br/>http://localhost:8000"]
        
        subgraph Endpoints["REST API Endpoints"]
            TTS["GET /tts<br/>text=&voice="]
            Voices["GET /voices"]
            Health["GET /health"]
        end
        
        KokoroEngine["Kokoro TTS Engine<br/>lang_code='p'<br/>Brazilian Portuguese"]
    end
    
    subgraph DataFiles["Static Data Files"]
        WordsData["words.ts<br/>300 words<br/>10 levels"]
        PronData["pronunciation.ts<br/>Spanish phonetic<br/>pronunciations"]
    end
    
    %% Connections
    UI --> State
    State --> LocalStorage
    State --> Audio
    Audio --> Server
    
    DataFiles --> State
    DataFiles --> UI
    
    LocalStorage --> DB
    DB --> WordsStore
    DB --> ProgressStore
    DB --> AudioStore
    
    Server --> FastAPI
    FastAPI --> Endpoints
    Endpoints --> KokoroEngine
    
    classDef frontend fill:#e3f2fd,stroke:#1976d2,stroke-width:3px
    classDef storage fill:#fff3e0,stroke:#f57c00,stroke-width:3px
    classDef backend fill:#e8f5e9,stroke:#388e3c,stroke-width:3px
    classDef data fill:#fce4ec,stroke:#c2185b,stroke-width:3px
    
    class Client,FrontendApp,UI,State,Audio frontend
    class Server,FastAPI,Endpoints,TTS,Voices,Health,KokoroEngine backend
    class LocalStorage,DB,WordsStore,ProgressStore,AudioStore storage
    class DataFiles,WordsData,PronData data
```

### System Components

| Component | Description | Location |
|-----------|-------------|----------|
| **Next.js App** | React frontend framework | `src/app/` |
| **Zustand Store** | State management | `src/store/useAppStore.ts` |
| **IndexedDB** | Local offline storage | `src/lib/db.ts` |
| **FastAPI Server** | Python backend | `backend/main.py` |
| **Kokoro TTS** | Text-to-speech engine | Python package |
| **Word Data** | 300 words in 10 levels | `src/data/words.ts` |
| **Pronunciations** | Spanish phonetic guides | `src/lib/pronunciation.ts` |

---

## 2. Data Structures

### Word Object

```typescript
interface Word {
  id: number;              // Unique identifier (1-300)
  level: number;           // Level 1-10
  portuguese: string;      // Portuguese word
  spanishCognate?: string; // Similar Spanish word (optional)
  spanishMeaning: string; // Spanish translation
  phrase: string;           // Example phrase in Portuguese
  phraseMeaning: string;    // Phrase translation in Spanish
  category: string;        // Category (saludos, personas, etc.)
  learned: boolean;        // Has user marked as learned
  timesReviewed: number;   // Number of times reviewed
}
```

### UserProgress Object

```typescript
interface UserProgress {
  currentLevel: number;    // Current unlocked level (1-10)
  totalLearned: number;    // Total words learned (0-300)
  streak: number;          // Consecutive days of study
  lastStudyDate: string;   // Last study date (YYYY-MM-DD)
  levelStats: {             // Stats per level
    [level: number]: {
      learned: number;     // Words learned in this level
      reviewed: number;   // Total reviews in this level
    }
  };
}
```

### Level Configuration

```typescript
interface Level {
  id: number;              // Level number (1-10)
  title: string;           // Title in Spanish
  description: string;     // Description in Spanish
  words: Word[];          // Words in this level (30 each)
}
```

### Class Diagram

```mermaid
classDiagram
    class Word {
        +number id
        +number level
        +string portuguese
        +string spanishCognate?
        +string spanishMeaning
        +string phrase
        +string phraseMeaning
        +string category
        +boolean learned
        +number timesReviewed
    }
    
    class UserProgress {
        +number currentLevel
        +number totalLearned
        +number streak
        +string lastStudyDate
        +object levelStats
    }
    
    class Level {
        +number id
        +string title
        +string description
    }
    
    Word "30" -- "1" Level : belongs to
    UserProgress "1" -- "10" Level : tracks progress for
```

---

## 3. State Management

### Zustand Store Structure

```typescript
interface AppState {
  // State Properties
  words: Word[];           // All 300 words
  progress: UserProgress; // User progress object
  currentLevel: number;   // Current level (1-10)
  isLoading: boolean;      // Loading state
  
  // Actions
  initialize: () => Promise<void>;
  markAsLearned: (wordId: number) => Promise<void>;
  markAsReviewed: (wordId: number) => Promise<void>;
  completeLevel: (level: number) => Promise<void>;
  getCurrentLevelWords: () => Word[];
  getLearnedCount: () => number;
}
```

### State Flow Diagram

```mermaid
flowchart LR
    subgraph Store["Zustand Store - useAppStore"]
        direction TB
        
        State["State Properties"]
        S1["words: Word[]"]
        S2["progress: UserProgress"]
        S3["currentLevel: number"]
        S4["isLoading: boolean"]
        
        Actions["Actions"]
        A1["initialize()"]
        A2["markAsLearned(id)"]
        A3["markAsReviewed(id)"]
        A4["completeLevel(level)"]
        A5["getCurrentLevelWords()"]
        A6["getLearnedCount()"]
        
        State --> Actions
    end
    
    subgraph Effects["Effects on State Change"]
        E1["Triggers UI re-render"]
        E2["Saves to IndexedDB"]
        E3["Updates progress bar"]
    end
    
    Actions --> E1
    Actions --> E2
    Actions --> E3
    
    classDef store fill:#e3f2fd,stroke:#1976d2
    classDef action fill:#c8e6c9,stroke:#388e3c
    classDef effect fill:#fff9c4,stroke:#f57c00
    
    class State,S1,S2,S3,S4 store
    class Actions,A1,A2,A3,A4,A5,A6 action
    class Effects,E1,E2,E3 effect
```

---

## 4. Storage System

### IndexedDB Schema

```mermaid
erDiagram
    WORD ||--|| LEVEL : belongs_to
    USER ||--|{ WORD : learns
    
    WORD {
        int id PK "Unique word ID"
        int level FK "Level 1-10"
        string portuguese "Portuguese word"
        string spanishCognate "Similar Spanish word"
        string spanishMeaning "Spanish translation"
        string phrase "Example phrase"
        string phraseMeaning "Phrase translation"
        string category "Word category"
        bool learned "Has user learned it?"
        int timesReviewed "How many times reviewed"
    }
    
    LEVEL {
        int id PK "Level number"
        string title "Level title"
        string description "Level description"
    }
    
    USER_PROGRESS {
        int currentLevel "Current unlocked level"
        int totalLearned "Total words learned"
        int streak "Days in a row"
        string lastStudyDate "Last study date"
        json levelStats "Stats per level"
    }
    
    AUDIO_CACHE {
        int wordId PK "Word ID"
        string audioUrl "Cached audio URL"
    }
```

### Database Operations

```typescript
// Reading
const words = await getAllWords();
const levelWords = await getWordsByLevel(1);
const progress = await getProgress();

// Writing
await updateWord(word);
await saveProgress(progress);
await saveAudioCache(wordId, audioUrl);
```

---

## 5. Audio System

### Audio Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as UI Component
    participant Server as TTS Server
    participant Kokoro as Kokoro Engine
    
    User->>UI: Click audio button
    UI->>Server: GET /tts?text=Olá&voice=pf_dora
    Server->>Kokoro: generateAudio("Olá", "pf_dora")
    Kokoro-->>Server: audio/wav
    Server-->>UI: audio response
    UI->>Audio: audio.play()
    User->>User: hears "Olá"
```

### Available Voices

| Voice ID | Name | Gender | Use Case |
|----------|------|--------|----------|
| `pf_dora` | Dora | Female | Default, recommended for learning |
| `pm_alex` | Alex | Male | Alternative voice |
| `pm_santa` | Santa | Male | Alternative voice |

### Backend Endpoints

```python
# GET /tts?text=Hello&voice=pf_dora
# Returns: audio/wav

# GET /voices
# Returns: {"voices": [...]}

# GET /health
# Returns: {"status": "ok"}
```

---

## 6. User Flows

### Complete Learning Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as UI Component
    participant Store as Zustand Store
    participant DB as IndexedDB
    participant Server as TTS Server
    
    %% Initialization
    Note over User,Store: App Initialization
    User->>UI: Opens browser
    UI->>Store: initialize()
    Store->>DB: getAllWords()
    DB-->>Store: words
    Store->>DB: getProgress()
    DB-->>Store: progress
    Store-->>UI: state ready
    
    %% Select Level
    Note over User,Store: Level Selection
    User->>UI: Click level
    UI->>Store: setState({currentLevel: 1})
    Store->>DB: getWordsByLevel(1)
    DB-->>Store: 30 words
    Store-->>UI: show words
    
    %% Learn Word
    Note over User,Server: Learning
    User->>UI: Click word
    UI->>UI: show flashcard
    User->>UI: play audio
    UI->>Server: GET /tts
    Server-->>UI: audio
    UI->>Audio: play
    User->>UI: flip card
    User->>UI: mark learned
    
    %% Save Progress
    Note over User,DB: Save Progress
    UI->>Store: markAsLearned(id)
    Store->>DB: updateWord({learned: true})
    Store->>DB: saveProgress({totalLearned++})
    Store-->>UI: update UI
```

### Initialization Flow

```mermaid
flowchart TB
    A1[App Starts] --> A2{IndexedDB<br/>has words?}
    A2 -->|No| A3[Load from<br/>words.ts]
    A3 --> A4[Save to<br/>IndexedDB]
    A2 -->|Yes| A5[Load from<br/>IndexedDB]
    A4 --> A6[Set State]
    A5 --> A6
    A6 --> A7[Show Levels]
    
    style A1 fill:#e3f2fd,stroke:#1976d2
    style A2 fill:#fff9c4,stroke:#f57c00
    style A3 fill:#c8e6c9,stroke:#388e3c
    style A4 fill:#c8e6c9,stroke:#388e3c
    style A5 fill:#c8e6c9,stroke:#388e3c
    style A6 fill:#e3f2fd,stroke:#1976d2
    style A7 fill:#e3f2fd,stroke:#1976d2
```

---

## 7. Component Architecture

### Component Hierarchy

```mermaid
flowchart TB
    subgraph App["Next.js App"]
        Home["Home Page<br/>(page.tsx)"]
        
        subgraph Views["Views"]
            LevelsView["Levels View<br/>(default)"]
            WordsView["Words List View"]
            FlashcardView["Flashcard View"]
        end
        
        subgraph Components["Components"]
            VoiceSelector["Voice Selector"]
            ProgressBar["Progress Bar"]
            LevelCard["Level Card"]
            WordCard["Word Card"]
            FlashCard["Flash Card"]
        end
        
        subgraph Hooks["Hooks & Stores"]
            useAppStore["useAppStore<br/>(Zustand)"]
            initialize["initialize()"]
            markAsLearned["markAsLearned()"]
        end
        
        subgraph Lib["Library Functions"]
            db["db.ts<br/>(IndexedDB)"]
            types["types.ts"]
            pronunciations["pronunciation.ts"]
        end
    end
    
    Home --> Views
    Views --> Components
    Components --> Hooks
    Hooks --> Lib
    
    classDef app fill:#e3f2fd,stroke:#1976d2
    classDef view fill:#c8e6c9,stroke:#388e3c
    classDef comp fill:#fff9c4,stroke:#f57c00
    classDef hook fill:#fce4ec,stroke:#c2185b
    classDef lib fill:#e1f5fe,stroke:#0288d1
    
    class App,Home app
    class Views,LevelsView,WordsView,FlashcardView view
    class Components,VoiceSelector,ProgressBar,LevelCard,WordCard,FlashCard comp
    class Hooks,useAppStore,initialize,markAsLearned hook
    class Lib,db,types,pronunciations lib
```

### UI Flow

```mermaid
flowchart LR
    subgraph Levels["Levels View"]
        L1[Show 10 Levels] --> L2[Show Progress]
        L2 --> L3[Show Continue Button]
    end
    
    subgraph Words["Words View"]
        W1[Show 30 Words] --> W2[Show Level Progress]
        W2 --> W3[Click Word]
    end
    
    subgraph Flashcard["Flashcard View"]
        F1[Front: Palavra] --> F2[Click: Play Audio]
        F2 --> F3[Flip: Frase]
        F3 --> F4[Play Phrase Audio]
        F4 --> F5[Mark Learned]
    end
    
    L3 --> W3
    W3 --> F1
    
    classDef levels fill:#e8f5e9,stroke:#388e3c
    classDef words fill:#e3f2fd,stroke:#1976d2
    classDef flashcard fill:#fff9c4,stroke:#f57c00
    
    class Levels,L1,L2,L3 levels
    class Words,W1,W2,W3 words
    class Flashcard,F1,F2,F3,F4,F5 flashcard
```

---

## 8. Technology Stack

| Category | Technology | Purpose | File Location |
|----------|------------|---------|---------------|
| **Frontend** | Next.js 14 | React framework | `src/app/` |
| **Language** | TypeScript | Type safety | `*.ts`, `*.tsx` |
| **Styling** | Tailwind CSS | Styling | `globals.css` |
| **State** | Zustand | State management | `src/store/` |
| **Storage** | IndexedDB (idb) | Offline storage | `src/lib/db.ts` |
| **Backend** | FastAPI | Python web server | `backend/main.py` |
| **TTS** | Kokoro-82M | Text-to-speech | Python package |
| **Data** | Arrays | Word storage | `src/data/words.ts` |
| **Pronunciation** | Object Map | Phonetic guides | `src/lib/pronunciation.ts` |

---

## Running the Application

### Frontend (Required)

```bash
cd portuguese-br
npm run dev
# Opens at http://localhost:3000
```

### Backend (Optional - for Audio)

```bash
cd backend
python3 main.py
# Server runs at http://localhost:8000
```

### Testing

```bash
# Test backend health
curl http://localhost:8000/health

# Test TTS
curl "http://localhost:8000/tts?text=Ola&voice=pf_dora" --output test.wav
```

---

## Key Features

1. **300 Words in 10 Levels** - Structured learning from basic to advanced
2. **Spanish Cognates** - Leverages similarity between Spanish and Portuguese
3. **Phonetic Pronunciations** - Spanish-style pronunciation guides
4. **Flashcard System** - Interactive learning with flip cards
5. **Brazilian Slang** - Colloquial Brazilian Portuguese, not formal
6. **Voice Selection** - Choose between Dora, Alex, or Santa voices
7. **Progress Tracking** - Tracks learned words, streak, and level completion
8. **Offline Support** - Works without internet after first load
9. **Kokoro TTS** - High-quality Brazilian Portuguese text-to-speech

---

## Project Structure

```
portuguese-br/
├── src/
│   ├── app/
│   │   ├── page.tsx          # Main app component
│   │   ├── layout.tsx       # Root layout
│   │   └── globals.css      # Global styles
│   ├── components/          # Flashcard and ReviewSession screens
│   ├── data/
│   │   └── words.ts         # 300 words data
│   ├── lib/
│   │   ├── types.ts         # TypeScript interfaces
│   │   ├── db.ts            # IndexedDB operations
│   │   ├── srs.ts           # Spaced repetition scheduling
│   │   ├── useTts.ts        # Audio playback, voice choice, server status
│   │   ├── useKeyboard.ts   # Keyboard shortcuts
│   │   └── pronunciation.ts # Pronunciation guides
│   └── store/
│       └── useAppStore.ts   # Zustand store
├── backend/
│   ├── main.py              # FastAPI server
│   └── requirements.txt      # Python dependencies
├── docs/
│   └── index.html           # Interactive documentation
└── README.md                # Project README
```

---

*Documentation generated for Português BR - A Portuguese learning app for Spanish speakers*