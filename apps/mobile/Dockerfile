# syntax=docker/dockerfile:1
# The web build of the app, served by nginx. Build from the repository root (shared package-lock.json):
#   docker build -f apps/mobile/Dockerfile --build-arg EXPO_PUBLIC_API_URL=http://localhost:3000 .
#
# EXPO_PUBLIC_API_URL is the projects-service URL as the *browser* sees it. Expo writes it into the
# JavaScript bundle at build time, so changing it means rebuilding the image.

ARG NODE_IMAGE=node:24-alpine
ARG NGINX_IMAGE=nginxinc/nginx-unprivileged:1.29-alpine

# 1. Export the static web build.
FROM ${NODE_IMAGE} AS build
ARG EXPO_PUBLIC_API_URL
RUN test -n "$EXPO_PUBLIC_API_URL" \
  || (echo "Pass --build-arg EXPO_PUBLIC_API_URL=<projects-service URL>" && exit 1)
WORKDIR /app
COPY package.json package-lock.json ./
COPY services/evm-service/package.json services/evm-service/
COPY services/projects-service/package.json services/projects-service/
COPY apps/mobile/package.json apps/mobile/
RUN npm ci --workspace apps/mobile --include-workspace-root=false --ignore-scripts
COPY apps/mobile/ apps/mobile/
WORKDIR /app/apps/mobile
ENV EXPO_PUBLIC_API_URL=${EXPO_PUBLIC_API_URL}
RUN npx expo export --platform web --output-dir dist

# 2. Serve the files with nginx as a non-root user (the unprivileged image listens on 8080).
FROM ${NGINX_IMAGE} AS runtime
COPY apps/mobile/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/mobile/dist /usr/share/nginx/html
EXPOSE 8080
