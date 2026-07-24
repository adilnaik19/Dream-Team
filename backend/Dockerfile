# ---- Build stage ----
FROM node:20-alpine AS build
WORKDIR /app

# Install dependencies (including dev) using the lockfile if present.
COPY package*.json ./
RUN npm install

# Generate Prisma client and compile TypeScript.
COPY prisma ./prisma
RUN npx prisma generate

# The workspace tsconfig extends ../tsconfig.base.json. Since the Docker build
# context is the backend directory, we recreate that shared base one level up.
RUN printf '%s' '{"compilerOptions":{"target":"ES2021","module":"commonjs","lib":["ES2021"],"moduleResolution":"node","declaration":true,"strict":true,"esModuleInterop":true,"allowSyntheticDefaultImports":true,"forceConsistentCasingInFileNames":true,"resolveJsonModule":true,"skipLibCheck":true,"sourceMap":true}}' > /tsconfig.base.json
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# ---- Runtime stage ----
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm install --omit=dev && npm cache clean --force

# Copy compiled output, Prisma schema and the generated client.
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build /app/node_modules/@prisma ./node_modules/@prisma

EXPOSE 4000
# migrate deploy is invoked by docker-compose command; default runs the API.
CMD ["node", "dist/index.js"]
