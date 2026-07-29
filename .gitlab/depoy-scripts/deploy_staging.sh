#!/usr/bin/env bash
cd "$HOME/admin"
# Remove running container if any
docker-compose -f "docker-compose-${DEPLOY_ENV}.yml" -p "${DEPLOY_ENV}_admin" down
# Bring up the container
docker-compose -f "docker-compose-${DEPLOY_ENV}.yml" -p "${DEPLOY_ENV}_admin" up -d
