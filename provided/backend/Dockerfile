# ---- Build stage ----
FROM node:24-alpine AS build
WORKDIR /app

# Install dependencies (including dev deps needed to build).
COPY package.json package-lock.json* ./
RUN npm install

# Compile TypeScript -> dist/.
COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src ./src
RUN npm run build

# ---- Runtime stage ----
FROM node:24-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

# Only production deps in the final image.
COPY package.json package-lock.json* ./
RUN npm install --omit=dev && npm cache clean --force

COPY --from=build /app/dist ./dist

EXPOSE 4000
CMD ["node", "dist/main.js"]
