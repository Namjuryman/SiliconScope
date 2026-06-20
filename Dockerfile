FROM node:22-slim AS build

WORKDIR /app

COPY backend/package*.json ./backend/
RUN cd backend && npm ci

COPY frontend/package*.json ./frontend/
RUN cd frontend && npm ci

COPY backend ./backend
COPY frontend ./frontend
COPY ic_database ./ic_database
COPY .env.example ./env.example

RUN cd frontend && npm run build
RUN cd backend && npm run build && npm prune --omit=dev

FROM node:22-slim AS runtime

WORKDIR /app
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=8751
ENV DATABASE_URL=/app/ic_database/ic_papers.sqlite
ENV PUBLIC_DIR=/app/frontend/dist
ENV IC_SEEKER_REQUIRE_LOGIN=0

COPY --from=build /app/backend ./backend
COPY --from=build /app/frontend/dist ./frontend/dist
COPY --from=build /app/ic_database ./ic_database
COPY --from=build /app/env.example ./.env.example

EXPOSE 8751
CMD ["node", "backend/dist/index.js"]
