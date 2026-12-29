FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Les variables PUBLIC_* sont figées dans les pages au moment du build.
ARG PUBLIC_SITE_URL
ARG PUBLIC_GSC_VERIFICATION
ARG PUBLIC_PLAUSIBLE_DOMAIN
ARG PUBLIC_GA4_ID
RUN test -n "$PUBLIC_SITE_URL" || (echo "PUBLIC_SITE_URL est obligatoire (--build-arg)" && exit 1)
RUN npm run build && npm run verify

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY server ./server
USER node
EXPOSE 3000
HEALTHCHECK CMD wget -qO- http://127.0.0.1:3000/healthz || exit 1
CMD ["node", "server/index.mjs"]
