# Setup Notes

- Start PostgreSQL and Redis with `docker compose -f infra/docker-compose.yml up -d`
- Copy env examples into local `.env` files
- Generate Prisma client before running API
- Use the local storage adapter during development
- For staging, use `docs/staging-deployment.md`
- The API exposes `/api/v1/health` for platform health checks
- The repo now includes Dockerfiles for `apps/api` and `apps/web`
- A self-hosted staging compose is available at `infra/staging/docker-compose.staging.yml`
