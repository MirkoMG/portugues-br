const FAL_KEY = 'demo';

export async function playKokoroAudio(text: string, voice: string = 'pf_dora'): Promise<void> {
  try {
    const response = await fetch('https://fal.run/fal-ai/kokoro/brazilian-portuguese', {
      method: 'POST',
      headers: {
        'Authorization': `Key ${FAL_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: text,
        voice: voice,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      const audio = new Audio(data.audio.url);
      audio.play();
    } else {
      throw new Error('TTS request failed');
    }
  } catch (error) {
    console.log('Kokoro API no disponible, usando voz del navegador');
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'pt-BR';
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  }
}