# Build static assets
FROM node:20-alpine AS build
WORKDIR /app

COPY package.json .npmrc ./
RUN npm install

COPY . .
RUN npm run build

# Serve static site
FROM node:20-alpine
WORKDIR /app

RUN npm i -g serve
COPY --from=build /app/build ./build

ENV PORT=3000
EXPOSE 3000

CMD ["sh", "-lc", "serve -s build -l ${PORT}"]
