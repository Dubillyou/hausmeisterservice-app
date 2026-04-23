# Staging Deployment

Stand: 23. April 2026

Dieses Projekt hat jetzt zwei saubere Wege fuer eine online erreichbare Staging-Umgebung:

1. Empfohlene Managed-Staging-Variante
2. Self-hosted Docker-Staging-Variante

## Empfehlung

Fuer schnelles echtes Live-Testing empfehle ich:

- Web: Vercel
- API: Railway
- PostgreSQL: Neon
- Object Storage: Cloudflare R2
- Redis: Railway Redis oder Upstash/Managed Redis

Warum diese Kombination:

- Vercel ist die native Plattform fuer Next.js und bietet Preview-/Staging-Deployments direkt aus Git.
- Railway deployt Docker- oder Node-Services unkompliziert aus Monorepos.
- Neon eignet sich gut fuer Staging, weil Branches und getrennte Connection URIs moeglich sind.
- Cloudflare R2 ist S3-kompatibel und passt direkt zur Storage-Abstraktion des Projekts.

Aktuelle Referenzen:

- Vercel Next.js docs: https://vercel.com/docs/frameworks/nextjs
- Railway CLI deploy docs: https://docs.railway.com/cli/deploying
- Railway `railway up`: https://docs.railway.com/cli/up
- Neon branch API: https://api-docs.neon.tech/reference/createprojectbranch
- Neon connection URI API: https://api-docs.neon.tech/reference/getconnectionuri
- Cloudflare R2 S3 compatibility: https://developers.cloudflare.com/r2/api/s3/api/

## Zielarchitektur

```mermaid
flowchart LR
  U["Browser / Mobile"] --> W["Web Staging (Vercel)"]
  U --> A["API Staging (Railway or Docker VPS)"]
  W --> A
  A --> P["PostgreSQL (Neon or managed Postgres)"]
  A --> R["Redis (Railway/managed)"]
  A --> S["S3-Compatible Storage (Cloudflare R2 / MinIO)"]
```

## ENV-Modell

Es gibt jetzt getrennte ENV-Beispiele fuer:

- Local:
  - `infra/env-examples/api.env.example`
  - `infra/env-examples/web.env.example`
  - `infra/env-examples/mobile.env.example`
- Staging:
  - `infra/env-examples/api.staging.env.example`
  - `infra/env-examples/web.staging.env.example`
  - `infra/env-examples/mobile.staging.env.example`
- Production:
  - `infra/env-examples/api.production.env.example`
  - `infra/env-examples/web.production.env.example`
  - `infra/env-examples/mobile.production.env.example`

Wichtige Prinzipien:

- `APP_BASE_URL` immer auf die echte online API-Domain setzen
- `CORS_ORIGIN` nie offen lassen, sondern auf die Web-Domain begrenzen
- `STORAGE_DRIVER` fuer Staging/Production auf `s3`
- `NEXT_PUBLIC_API_URL` und `EXPO_PUBLIC_API_URL` immer auf die online API zeigen lassen

## Managed Staging Setup

### 1. PostgreSQL auf Neon

Empfehlung:

- ein Neon-Projekt fuer dieses Produkt anlegen
- Branch `staging` erzeugen
- Connection URI fuer `staging` erzeugen
- diese URI als `DATABASE_URL` in Railway setzen

### 2. Storage auf Cloudflare R2

Empfehlung:

- Bucket `hausmeisterservice-staging` anlegen
- S3 Access Key / Secret erzeugen
- in der API setzen:
  - `STORAGE_DRIVER=s3`
  - `S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com`
  - `S3_REGION=auto`
  - `S3_BUCKET=hausmeisterservice-staging`
  - `S3_ACCESS_KEY=...`
  - `S3_SECRET_KEY=...`

### 3. API auf Railway

Empfehlung:

- neues Railway-Projekt fuer `hausmeisterservice-staging`
- Service fuer API anlegen
- Root/Source auf Repo lassen, Dockerfile: `apps/api/Dockerfile`
- Healthcheck auf `/api/v1/health`
- Umgebungsvariablen aus `infra/env-examples/api.staging.env.example` setzen
- danach einmal Migration + Seed ausfuehren

Praxis:

- Deploy ueber GitHub oder `railway up`
- falls noetig als Pre-Deploy Command:
  - Prisma generate
  - Prisma migrate deploy

### 4. Web auf Vercel

Empfehlung:

- neues Vercel-Projekt mit Root Directory `apps/web`
- `NEXT_PUBLIC_API_URL=https://api.staging.example.com/api/v1`
- Staging-Domain, z. B. `staging.example.com`
- Preview Deployments fuer Pull Requests aktiv lassen

### 5. Mobile Staging

Fuer den Handy-Test:

- `apps/mobile/.env` auf `EXPO_PUBLIC_API_URL=https://api.staging.example.com/api/v1`
- Expo Development Build oder Preview Build verwenden
- alternativ Web zuerst im Browser testen und Mobile danach gegen dieselbe API laufen lassen

## Self-hosted Staging Setup

Als schnelle VPS-/VM-Variante ist jetzt vorhanden:

- Compose: `infra/staging/docker-compose.staging.yml`
- Proxy: `infra/staging/Caddyfile`
- Compose ENV: `infra/env-examples/staging.compose.env.example`

Diese Variante bringt:

- Caddy als Reverse Proxy
- Web als Docker-Container
- API als Docker-Container
- PostgreSQL
- Redis
- MinIO als S3-kompatibles Staging-Storage

### Self-hosted Start

1. Datei `infra/env-examples/staging.compose.env.example` kopieren, z. B. nach `.env.staging`
2. Domains eintragen:
   - `STAGING_WEB_DOMAIN`
   - `STAGING_API_DOMAIN`
3. Dann starten:

```bash
docker compose --env-file .env.staging -f infra/staging/docker-compose.staging.yml up -d --build
```

4. Danach API pruefen:

```bash
curl https://api.staging.example.com/api/v1/health
```

## Erstes Staging-Go-Live

Minimaler Durchstich fuer echten Live-Test:

1. Web online deployen
2. API online deployen
3. DB und Storage anbinden
4. `DATABASE_URL` setzen
5. `STORAGE_DRIVER=s3` setzen
6. Migrationen ausfuehren
7. Seed laden
8. Login im Browser testen
9. Task -> Evidence -> Submission -> Review -> PDF -> Data Room testen

## Staging-Checkliste

- API-Healthcheck liefert `status=ok`
- Web kann sich gegen die API einloggen
- `/api/v1/tasks` liefert Daten online
- Evidence-Uploads erzeugen echte Storage-Objekte
- PDF-Download funktioniert ueber signierte URL
- Data Room zeigt Protokolle, Evidence und PDFs
- Mobile App kann gegen dieselbe Staging-API zugreifen
