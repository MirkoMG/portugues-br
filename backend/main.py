from fastapi import FastAPI, Query
from fastapi.responses import Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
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

def tensor_to_wav(audio_tensor, sample_rate=24000):
    audio_np = audio_tensor.cpu().detach().numpy().flatten()
    audio_int16 = (audio_np * 32767).astype(np.int16)
    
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
async def text_to_speech(text: str = Query(..., description="Text to convert to speech", example="Olá, tudo bem?"), 
                          voice: str = Query("pf_dora", description="Voice ID", enum=["pf_dora", "pm_alex", "pm_santa"])):
    try:
        result = list(pipeline(text, voice=voice))
        
        wav_data = b""
        for item in result:
            audio_tensor = item.output.audio
            wav_data += tensor_to_wav(audio_tensor)

        return Response(
            content=wav_data,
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