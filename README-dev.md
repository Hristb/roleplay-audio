# roleplay-audio — Guía para desarrolladores

Este documento está pensado para un desarrollador (incluso sin mucha experiencia) que necesite entender rápidamente la arquitectura del proyecto, qué hace cada carpeta y cómo ejecutar y depurar la aplicación en Windows (PowerShell).

Contenido
- ¿Qué es este proyecto?
- Estructura de carpetas con explicación simple
- Cómo preparar el entorno (Windows / PowerShell)
- Variables de entorno importantes
- Cómo arrancar (frontend y backend)
- Flujo de datos (qué ocurre cuando grabas y envías audio)
- Notas de debugging y problemas comunes

Qué es este proyecto
---------------------
Es una aplicación de ejemplo para realizar una experiencia de "roleplay" por voz. Tiene dos partes principales:

- Frontend: aplicación React (Vite) que permite grabar audio en el navegador y enviar el archivo al backend.
- Backend: servidor Node.js/Express que recibe el audio, lo transcribe (STT), pide una respuesta a un motor de chat (OpenAI o n8n) y devuelve texto y (opcionalmente) un audio TTS para reproducir.

Estructura de carpetas (explicación amigable)
-------------------------------------------
Root (raíz)
- `package.json` — scripts útiles para arrancar frontend/backend en paralelo desde la raíz.
- `README.md` — documentación general (ya actualizada).
- `README-dev.md` — este documento (guía para desarrolladores).

Frontend (`/frontend`)
- `package.json` — dependencias y scripts (ej. `npm run dev` arranca Vite).
- `index.html` — entrada HTML que carga la app React.
- `src/` — todo el código de React:
  - `main.jsx` / `App.jsx` — arranque de la app.
  - `pages/` — páginas (ej. `Home.jsx`).
  - `features/roleplay/` — lógica de la funcionalidad principal (grabación, envío de audio):
    - `RoleplayPage.jsx` — página principal de roleplay.
    - `hooks/useRecorder.js` — hook que usa MediaRecorder para crear el audio blob.
    - `services/voiceChatApi.js` — código que envía el audio al backend (`POST /voice/process`).
  - `components/` — pequeños componentes UI reutilizables: `AudioButton`, `ConversationPanel`, etc.

Backend (`/backend`)
- `package.json` — dependencias (Express, multer, openai, ffmpeg helpers) y scripts (`npm run dev`, `npm start`).
- `.env` — archivo de variables de entorno (no lo subas a git con tu API key si es privada).
- `src/app.js` — punto de entrada del servidor Express. Aquí se configura CORS, static files (`/tmp`) y las rutas.
- `src/routes/voice.routes.js` — define la ruta `POST /voice/process` que recibe audio.
- `src/middleware/uploadAudio.js` — configuración de `multer` para recibir y guardar el audio (temporalmente en `backend/tmp`).
- `src/controllers/voice.controller.js` — lógica principal: recibe el archivo, llama a STT, luego a Chat, luego a TTS y responde al frontend.
- `src/services/` — servicios que realizan las tareas pesadas:
  - `stt.service.js` — transcribe audio. Actualmente usa `ffmpeg` para convertir el audio a mp3 y llama a OpenAI (Whisper) si tienes `OPENAI_API_KEY`. Si no hay clave, devuelve un texto placeholder.
  - `chat.service.js` — envía la transcripción a OpenAI o (opcional) a un webhook de n8n; devuelve la respuesta del asistente.
  - `tts.service.js` — genera audio a partir de texto. Hay una versión nativa (PowerShell/SAPI) y la opción de generar TTS desde un workflow (n8n) o servicio externo.
- `src/clients/openai/` — cliente que inicializa la SDK de OpenAI si hay una clave disponible.
- `backend/tmp/` — carpeta donde se guardan archivos temporales (audios subidos y generados). El servidor sirve esta carpeta como `/tmp` en HTTP.

Flujo simplificado (qué ocurre cuando presionas "Record" y envías)
----------------------------------------------------------------
1. El navegador graba audio con `MediaRecorder` y construye un `Blob`.
2. El frontend envía el `Blob` al backend en `POST /voice/process` usando `fetch` y `FormData`.
3. El backend recibe el archivo (multer lo guarda en `backend/tmp`) y `voice.controller` lo procesa:
   - `stt.service` convierte el archivo si hace falta y llama a la API de transcripción (OpenAI Whisper) — devuelve texto.
   - `chat.service` manda ese texto a OpenAI o a n8n (si configuraste `N8N_WEBHOOK_URL`) y obtiene la respuesta de tipo texto.
   - `tts.service` (opcional) genera un archivo de audio (wav/mp3) con la respuesta y devuelve una URL pública `ttsUrl` (por ejemplo `/tmp/tts-123.wav`).
4. El backend responde JSON: `{ text, reply, ttsUrl? }`.
5. El frontend añade ambos mensajes al panel de conversación y reproduce la respuesta: actualmente usa `speechSynthesis` del navegador como fallback, pero si `ttsUrl` existe puede reproducir ese archivo.

Variables de entorno importantes
--------------------------------
- `PORT` — puerto donde corre el backend (por defecto 3000).
- `OPENAI_API_KEY` — clave para usar OpenAI (STT y Chat). Si no está, el sistema usa placeholders.
- `OPENAI_CHAT_MODEL` — modelo de chat a usar (por defecto `gpt-3.5-turbo`).
- `N8N_WEBHOOK_URL` — (opcional) URL del webhook en n8n si quieres que n8n actúe como "cerebro" en vez de llamar directamente a OpenAI.
- `N8N_WEBHOOK_TOKEN` — (opcional) token para proteger el webhook.

Cómo preparar y ejecutar (Windows PowerShell)
--------------------------------------------
1) Instalar dependencias del backend:

```powershell
cd D:\Proyectos\vibe_coding\roleplay-audio\backend
npm install
```

2) Crear `.env` (copiar `.env.example` o crear uno nuevo) y añadir las variables necesarias (al menos `PORT`, y si vas a usar OpenAI, `OPENAI_API_KEY`).

3) Ejecutar backend (dev):

```powershell
npm run dev
```

4) Instalar y ejecutar frontend (en otra terminal):

```powershell
cd D:\Proyectos\vibe_coding\roleplay-audio\frontend
npm install
npm run dev
```

5) Abrir la app en el navegador (Vite suele usar `http://localhost:5173`).

Si prefieres arrancar ambos desde la raíz y tienes `concurrently`:

```powershell
cd D:\Proyectos\vibe_coding\roleplay-audio
npm start
```

Notas de debugging / problemas comunes
------------------------------------
- "nodemon no se reconoce": instala `nodemon` localmente con `npm i -D nodemon` o usa `npx nodemon`.
- Errores de ffmpeg: usamos `ffmpeg-static` para evitar instalar ffmpeg manual, pero en sistemas muy antiguos puede fallar. En ese caso instala ffmpeg y asegúrate de que su ruta esté en `PATH`.
- Si `OPENAI_API_KEY` está ausente, verás en la consola mensajes indicando que se usarán placeholders.
- Ver logs del backend para ver errores concretos (ruta: donde arrancaste `npm run dev`).
- Si hay problemas con CORS, revisa `src/app.js` (el backend permite por defecto `http://localhost:5173` o lo que pongas en `VITE_ORIGIN`).

Buenas prácticas
----------------
- No subas claves secretas a git. Añade `.env` a `.gitignore` si aún no está.
- Limpia `backend/tmp` periódicamente (scripts o `tmp` rotate) para no llenar disco.
- En producción, protege el endpoint y limita el tamaño de uploads (ya hay un límite de 10MB en `multer`).

¿Quieres que haga más?
- Puedo añadir un script para limpiar archivos temporales automáticamente.
- Puedo actualizar el frontend para reproducir automáticamente `ttsUrl` cuando esté presente.
- Puedo crear un ejemplo de workflow n8n y añadirlo al repo como `n8n-workflow.json`.

---

Si quieres, hago un commit con este archivo y lo subo al repositorio ahora.
