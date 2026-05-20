FROM node:20-alpine

WORKDIR /app

COPY package.json ./

RUN npm install --omit=dev

COPY src ./src

COPY .env ./

EXPOSE 5000

USER node

CMD ["node", "src/index.js"]