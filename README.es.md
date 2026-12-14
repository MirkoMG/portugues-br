# Português BR 🇧🇷

Una app para aprender portugués brasileño diseñada para hispanohablantes. Aprende a través de inmersión, cognados y expresiones coloquiales reales.

[![Next.js](https://img.shields.io/badge/Next.js-14-000?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178c6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3.11-3776ab?style=flat&logo=python)](https://www.python.org/)

🇺🇸 [Leer en inglés](README.md)

## Características

- 📚 **300 Palabras** en 10 niveles progresivos
- 🎯 **Cognados** - Aprovecha las similitudes entre español y portugués
- 🗣️ **Frases Reales** - Portugués brasileño coloquial
- 🔊 **Audio TTS** - Texto a voz con Kokoro
- 📱 **Soporte Offline** - Funciona sin internet
- 🇧🇷 **UI con la bandera brasileña** - Tema verde, amarillo y azul
- 📖 **Pronunciación en español** - Guías fonéticas
- 🔄 **Seguimiento de progreso** - Rachas y completado de niveles
- 🔁 **Repetición espaciada** - Repaso diario de las palabras aprendidas, según qué tan bien las recuerdas
- ⌨️ **Atajos de teclado** - Espacio voltear · ←/→ navegar · Enter aprendido · P escuchar · Esc volver
- 📚 **API Swagger** - Documentación interactiva de TTS

## Inicio Rápido

### Opción 1: Usando scripts (Recomendado)

```bash
git clone https://github.com/MirkoMG/portugues-br.git
cd portugues-br
./setup.sh
./run.sh
```

### Opción 2: Instalación manual

```bash
git clone https://github.com/MirkoMG/portugues-br.git
cd portugues-br
npm install
npm run dev

# En otra terminal, para audio:
cd backend
pip install -r requirements.txt
python main.py
```

Luego abre:
- **App:** http://localhost:3000
- **Swagger Docs:** http://localhost:8000/docs

Si el backend corre en otra dirección, define `NEXT_PUBLIC_TTS_URL` (por ejemplo en `.env.local`). Si el backend no está disponible, la app usa la voz integrada del navegador.

---

## Requisitos

### Frontend (Requerido)
- Node.js 18+
- npm o yarn

### Backend (Opcional - para audio)
- Python 3.10+
- pip

---

## Instalación

### 1. Frontend

```bash
cd portugues-br
npm install
```

### 2. Backend (para audio)

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Limpiar (Reiniciar al estado original)

```bash
rm -rf backend/venv node_modules .next .turbo .eslintcache
```

---

## Ejecutar la Aplicación

### Iniciar Frontend

```bash
cd portugues-br
npm run dev
```

La app estará disponible en **http://localhost:3000**

### Iniciar Backend (para audio)

```bash
cd backend
source venv/bin/activate
python main.py
```

La API estará disponible en **http://localhost:8000**

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc
- **Health Check:** http://localhost:8000/health

---

## Endpoints de la API

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/tts` | GET | Generar audio desde texto |
| `/voices` | GET | Obtener voces disponibles |
| `/health` | GET | Verificar estado del servidor |

### Ejemplo: Generar Audio

```bash
curl "http://localhost:8000/tts?text=Ola%20mundo&voice=pf_dora" -o hello.wav
```

---

## Estructura del Proyecto

```
portugues-br/
├── src/
│   ├── app/               # Páginas de Next.js
│   │   ├── page.tsx       # Componente principal
│   │   ├── layout.tsx     # Layout raíz
│   │   └── globals.css    # Estilos
│   ├── data/
│   │   ├── words.ts       # Datos de 300 palabras
│   │   ├── conjugations.ts # Conjugaciones verbales
│   │   └── usageTips.ts   # Consejos de uso
│   ├── lib/
│   │   ├── types.ts       # Interfaces TypeScript
│   │   ├── db.ts          # Operaciones IndexedDB
│   │   └── pronunciation.ts # Pronunciaciones en español
│   └── store/
│       └── useAppStore.ts # Gestión de estado con Zustand
├── backend/
│   └── main.py            # Servidor FastAPI
└── docs/
    └── index.html         # Documentación de arquitectura
```

---

## Desarrollo

```bash
# Terminal 1: Frontend
npm run dev

# Terminal 2: Backend
cd backend && source venv/bin/activate && python main.py
```

### Build para Producción

```bash
npm run build
```

---

## Tecnologías

### Frontend
- **Next.js 16** - Framework React
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos
- **Zustand** - Gestión de estado
- **IndexedDB (idb)** - Almacenamiento local

### Backend
- **FastAPI** - Framework web Python
- **Kokoro** - Motor de texto a voz
- **Uvicorn** - Servidor ASGI

---

## Arquitectura

Ver [docs/index.html](docs/index.html) para diagramas y documentación detallada.

---

## Contribuir

1. Haz un fork del repositorio
2. Crea una rama para tu feature
3. Haz tus cambios
4. Envía un pull request

---

## Licencia

MIT

---

## Créditos

- **Kokoro TTS** - https://github.com/hexgrad/kokoro
- **Frases en Portugués Brasileño** - Expresiones coloquiales
- **Cognados en Español** - Mapeo de palabras español-portugués

---

## Construido con OpenCode

Esta app fue desarrollada con la ayuda de [OpenCode](https://opencode.ai), un asistente de programación con IA de código abierto.

---

## Soporte

Para problemas o preguntas, abre un issue en GitHub.
