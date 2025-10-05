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

# Iniciar frontend (en otra terminal)
cd ..\frontend
npm run dev

# (Alternativa: desde la raíz si tienes concurrently instalado)
cd D:\Proyectos\vibe_coding\roleplay-audio
npm start
```

Si quieres que haga un commit con estos cambios, lo hago ahora.
