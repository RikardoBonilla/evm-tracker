# syntax=docker/dockerfile:1
# Build from the repository root, because the workspaces share one package-lock.json:
#   docker build -f services/projects-service/Dockerfile .

ARG NODE_IMAGE=node:24-alpine

# 1. Install this workspace's dependencies and compile TypeScript.
FROM ${NODE_IMAGE} AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY services/evm-service/package.json services/evm-service/
COPY services/projects-service/package.json services/projects-service/
COPY apps/mobile/package.json apps/mobile/
RUN npm ci --workspace services/projects-service --include-workspace-root=false --ignore-scripts
COPY services/projects-service/ services/projects-service/
RUN npm run build --workspace services/projects-service

# 2. Production dependencies of this service only (see docker/prune-workspace-deps.mjs).
FROM ${NODE_IMAGE} AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY services/evm-service/package.json services/evm-service/
COPY services/projects-service/package.json services/projects-service/
COPY apps/mobile/package.json apps/mobile/
COPY docker/prune-workspace-deps.mjs docker/
RUN npm ci --workspace services/projects-service --include-workspace-root=false --omit=dev --ignore-scripts \
  && node docker/prune-workspace-deps.mjs services/projects-service \
  && npm cache clean --force

# 3. Runtime: compiled code and production dependencies, run as the non-root "node" user.
FROM ${NODE_IMAGE} AS runtime
# No package manager at runtime: the service only needs node. (The base layer keeps the files,
# so this does not shrink the image; it removes tools an attacker could use.)
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
  /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/services/projects-service/package.json services/projects-service/
COPY --from=build --chown=node:node /app/services/projects-service/dist services/projects-service/dist
USER node
WORKDIR /app/services/projects-service
EXPOSE 3000
CMD ["node", "dist/main.js"]
