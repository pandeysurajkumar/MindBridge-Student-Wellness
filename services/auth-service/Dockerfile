FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=4001
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
USER node
EXPOSE 4001
CMD ["node","src/index.js"]
