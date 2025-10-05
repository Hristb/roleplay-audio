# roleplay-audio

Scaffold mínimo para una app de roleplay por voz (frontend React + backend Node/Express).

Estructura creada:

- frontend/ (Vite + React)
- backend/ (Node + Express + OpenAI clients)

Qué incluye:
- componentes React básicos y hooks de grabación
- endpoints backend esqueléticos para recibir audio y devolver TTS

Cómo usar (rápido):

1. Frontend
   - cd frontend
   - npm install
   - npm run dev

2. Backend
   - cd backend
   - npm install
   - cp .env.example .env (y setear OPENAI_API_KEY)
   - npm start

Notas
- Los servicios OpenAI están esbozados con placeholders. Reemplaza con tus llaves y lógicas.
- Este scaffold es intencionalmente ligero para que lo adaptes a tu stack.

Cambios y archivos añadidos (resumen)

- Frontend
   - `index.html`, `package.json`
   - `src/main.jsx`, `src/App.jsx`, `src/pages/Home.jsx`
   - Componentes: `src/components/AudioButton.jsx`, `ConversationPanel.jsx`, `TopicsSidebar.jsx`
   - Feature roleplay: `src/features/roleplay/RoleplayPage.jsx`
      - `hooks/useRecorder.js` (captura audio con MediaRecorder)
      - `services/voiceChatApi.js` (envía audio al backend)
      - `lib/audio.js`, `lib/timer.js`
      - `store/sessionStore.js`

- Backend
   - `package.json`, `.env.example`
   - `src/app.js` (Express + CORS + static `/tmp`)
   - `src/config/env.js`
   - Rutas: `src/routes/voice.routes.js`
   - Controladores: `src/controllers/voice.controller.js` (procesa audio, invoca STT/Chat/TTS)
   - Services:
      - `src/services/stt.service.js` (placeholder transcripción)
      - `src/services/chat.service.js` (placeholder chat)
      - `src/services/tts.service.js` (implementación Windows PowerShell/SAPI que genera WAV en `backend/tmp`)
   - OpenAI client placeholders: `src/clients/openai/openai.client.js`, `src/clients/openai/models.js`
   - Middleware: `src/middleware/uploadAudio.js` (multer setup para `tmp/`)
   - Utils: `src/utils/audio.js`, `src/utils/logger.js`

Qué está listo para probar

- Backend recibe archivos en `POST /voice/process` y devuelve JSON `{ text, reply, ttsUrl }`.
- Frontend envía audio grabado al endpoint y reproduce la respuesta usando Web Speech API por defecto.
- Implementé un fallback de TTS en backend que genera un `.wav` vía PowerShell (Windows) y lo sirve desde `/tmp`.

Problemas conocidos y notas

- El TTS vía PowerShell solo funciona en Windows y requiere que el proceso tenga permisos para lanzar `powershell` y crear archivos en `backend/tmp`.
- Si el frontend no inicia con `npm start` desde la raíz, prueba ejecutar `npm run dev` dentro de `frontend` y `npm start` dentro de `backend` por separado para ver errores concretos.
- Revisa `backend/.env` para agregar `OPENAI_API_KEY` si quieres integrar servicios OpenAI reales.

Comandos útiles

```powershell
# Instalar dependencias (frontend + backend)
cd D:\Proyectos\vibe_coding\roleplay-audio\backend
npm install
cd ..\frontend
npm install

# Iniciar backend
cd ..\backend
npm start

# roleplay-audio

Scaffold mínimo para una app de roleplay por voz (frontend React + backend Node/Express).

Este repo ahora incluye integraciones opcionales con OpenAI (STT + Chat), conversión de audio con ffmpeg y la posibilidad de delegar la lógica de conversación a n8n (workflow engine).

Resumen de mejoras
- Integración con OpenAI para transcripciones (Whisper) y chat (Chat Completions / Responses) con fallback a placeholders si no hay clave.
- Conversión automática de audio (webm -> mp3) usando `ffmpeg-static` + `fluent-ffmpeg`.
- Soporte para usar n8n como "cerebro": el backend puede enviar la transcripción a un webhook de n8n y usar la respuesta en lugar de llamar directamente a OpenAI.

Contenido principal
- frontend/ (Vite + React)
- backend/ (Node + Express)

Instalación y configuración

1) Backend

```powershell
cd D:\Proyectos\vibe_coding\roleplay-audio\backend
npm install
```

Variables de entorno (crea `backend/.env`):

```
PORT=3000
OPENAI_API_KEY=sk_...                # opcional: tu clave de OpenAI (si vas a usar OpenAI directamente)
OPENAI_CHAT_MODEL=gpt-3.5-turbo      # opcional: override del modelo de chat
N8N_WEBHOOK_URL=https://...         # opcional: URL del webhook de n8n (si usas n8n como cerebro)
N8N_WEBHOOK_TOKEN=mi-token-secreto  # opcional: token para proteger el webhook
```

2) Frontend

```powershell
cd D:\Proyectos\vibe_coding\roleplay-audio\frontend
npm install
```

Cómo ejecutar

- Backend (en una terminal PowerShell):

```powershell
cd D:\Proyectos\vibe_coding\roleplay-audio\backend
npm run dev   # usa nodemon para desarrollo
```

- Frontend (en otra terminal PowerShell):

```powershell
cd D:\Proyectos\vibe_coding\roleplay-audio\frontend
npm run dev
```

Alternativa: desde la raíz si tienes `concurrently` instalado (ya está en `package.json` raíz):

```powershell
cd D:\Proyectos\vibe_coding\roleplay-audio
npm start
```

Cómo funciona (contrato básico)

- Endpoint: `POST /voice/process` (form-data, campo `file`)
- Response JSON: `{ text: string, reply: string, ttsUrl?: string }`

Integración con n8n (opcional)

- Recomiendo usar un webhook síncrono en n8n para empezar.
- El backend enviará `{ text, meta }` a `N8N_WEBHOOK_URL` y esperará `{ reply, ttsUrl? }`.
- En n8n puedes encadenar nodos: recibir webhook → llamar a OpenAI (o a otros servicios) → generar TTS (opcional) → responder.

Notas importantes

- Si no defines `OPENAI_API_KEY`, el sistema hará fallback a los placeholders que existían antes.
- `ffmpeg-static` está incluido para convertir audio y evita tener que instalar ffmpeg manualmente en el sistema. Todavía pueden aparecer advertencias o incompatibilidades en sistemas muy antiguos.
- Asegúrate de no subir tu `OPENAI_API_KEY` a repositorios públicos.

Problemas conocidos y próximos pasos sugeridos

- Los archivos subidos por `multer` quedan en `backend/tmp` — se recomienda añadir limpieza periódica en producción.
- Actualmente el historial de conversación no se mantiene; para contexto entre turns podemos guardar mensajes en memoria, Redis o una BD y enviarlos al modelo en cada request.

Comandos útiles

```powershell
# Instalar dependencias (backend + frontend)
cd D:\Proyectos\vibe_coding\roleplay-audio\backend
npm install
cd ..\frontend
npm install

# Ejecutar backend
cd ..\backend
npm run dev

# Ejecutar frontend (en otra terminal)
cd ..\frontend
npm run dev

# (Alternativa desde la raíz)
cd D:\Proyectos\vibe_coding\roleplay-audio
npm start
```

Si quieres, ahora crearé un commit con los cambios actuales (implementación OpenAI / ffmpeg + README actualizado) y haré push al repositorio remoto. Si tu repositorio requiere autenticación, te pediré credenciales o te indicaré el error.
