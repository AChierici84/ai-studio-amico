FROM node:20-slim

WORKDIR /app

COPY package*.json ./
# package-lock.json non è su Git, quindi "npm ci" non può funzionare
RUN npm install --no-audit --no-fund

COPY . .

# Vite scrive questi valori nel codice durante la build: il file .env non arriva fin qui.
# Per cambiarli basta creare una Variable con lo stesso nome nelle impostazioni dello Space.
ARG VITE_BOT_3D_ENABLED=true
ARG VITE_GOOGLE_TTS_KEY=attiva
ARG VITE_GOOGLE_TTS_VOICE=it-IT-Neural2-F
ARG VITE_GOOGLE_TTS_RATE=1.05
ARG VITE_GOOGLE_TTS_PITCH=4.0
RUN npm run build
RUN npm prune --omit=dev

# Lo Space gira come utente 1000 (node): deve poter salvare le correzioni imparate
RUN mkdir -p server/memoria && chown -R node:node server/memoria

ENV NODE_ENV=production
ENV PORT=7860

EXPOSE 7860

CMD ["npm", "start"]
