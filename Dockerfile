FROM node:18-alpine

WORKDIR /app

COPY server/package*.json ./server/

WORKDIR /app/server
RUN npm ci --only=production

COPY server/ ./server

EXPOSE 3000

CMD ["node", "server.js"]
