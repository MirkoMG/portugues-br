from fastapi import FastAPI, Query
from fastapi.responses import Response
from fastapi.middleware.cors import CORSMiddleware
from kokoro import KPipeline
import torch
import io
import numpy as np
import wave

app = FastAPI(
    title="Português BR - TTS API",
    description="Brazilian Portuguese Text-to-Speech API using Kokoro TTS. Generate audio from Portuguese text with multiple voice options.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_tags=[
        {
            "name": "TTS",
            "description": "Text-to-Speech generation endpoints"
        },
        {
            "name": "Health",
            "description": "Health check and status endpoints"
        },
        {
            "name": "Voices",
            "description": "Available voice options"
        }
    ]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

print("Loading Kokoro pipeline...")
pipeline = KPipeline(lang_code='p', repo_id='hexgrad/Kokoro-82M')
print("Kokoro loaded successfully!")

def to_numpy(audio):
    if isinstance(audio, torch.Tensor):
        audio = audio.detach().cpu().numpy()
    return np.asarray(audio, dtype=np.float32).flatten()

def samples_to_wav(audio_np, sample_rate=24000):
    # Clip first: values outside [-1, 1] would wrap around in int16 and crackle.
    audio_int16 = (np.clip(audio_np, -1.0, 1.0) * 32767).astype(np.int16)
    
    buffer = io.BytesIO()
    with wave.open(buffer, 'wb') as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(sample_rate)
        wav_file.writeframes(audio_int16.tobytes())
    
    return buffer.getvalue()

@app.get(
    "/tts",
    tags=["TTS"],
    summary="Generate speech from text",
    description="Generate Brazilian Portuguese speech from text. Returns audio in WAV format.",
    responses={
        200: {
            "description": "Audio file in WAV format",
            "content": {"audio/wav": {"schema": {"type": "string", "format": "binary"}}}
        },
        500: {"description": "Error generating audio"}
    }
)
def text_to_speech(text: str = Query(..., description="Text to convert to speech", example="Olá, tudo bem?"), 
                          voice: str = Query("pf_dora", description="Voice ID", enum=["pf_dora", "pm_alex", "pm_santa"])):
    try:
        # Plain `def` (not async) so FastAPI runs this blocking inference in a
        # threadpool instead of stalling the event loop.
        # Long text is split into several chunks: join the samples and write a
        # single WAV, since concatenated WAV files only play the first chunk.
        chunks = [to_numpy(item.audio) for item in pipeline(text, voice=voice) if item.audio is not None]
        if not chunks:
            return Response(content="No audio generated", status_code=500)

        return Response(
            content=samples_to_wav(np.concatenate(chunks)),
            media_type="audio/wav"
        )
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
        return Response(content=str(e), status_code=500)

@app.get(
    "/voices",
    tags=["Voices"],
    summary="Get available voices",
    description="Returns a list of all available Brazilian Portuguese voices for TTS",
    responses={
        200: {
            "description": "List of available voices",
            "content": {
                "application/json": {
                    "example": {
                        "voices": [
                            {"id": "pf_dora", "name": "Dora", "gender": "female"},
                            {"id": "pm_alex", "name": "Alex", "gender": "male"},
                            {"id": "pm_santa", "name": "Santa", "gender": "male"}
                        ]
                    }
                }
            }
        }
    }
)
async def get_voices():
    return {
        "voices": [
            {"id": "pf_dora", "name": "Dora", "gender": "female", "description": "Female voice - recommended for learning"},
            {"id": "pm_alex", "name": "Alex", "gender": "male", "description": "Male voice"},
            {"id": "pm_santa", "name": "Santa", "gender": "male", "description": "Male voice - deeper tone"}
        ]
    }

@app.get(
    "/health",
    tags=["Health"],
    summary="Health check",
    description="Check if the TTS server is running and healthy.",
    responses={
        200: {
            "description": "Server is healthy",
            "content": {
                "application/json": {
                    "example": {"status": "ok"}
                }
            }
        }
    }
)
async def health():
    return {"status": "ok", "service": "Português BR TTS", "version": "1.0.0"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)