# Backend TTS - Kokoro

## Installation

1. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

## Running

```bash
python main.py
```

The server runs at `http://localhost:8000`

## Endpoints

- `GET /tts?text=Hello&voice=pf_dora` - Generate audio
- `GET /voices` - List available voices
- `GET /health` - Service health check

## Available Voices

- `pf_dora` - Female voice (recommended)
- `pm_alex` - Male voice
- `pm_santa` - Male voice