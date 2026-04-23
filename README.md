# Hausmeisterservice MVP

Objektzentriertes MVP fuer Hausmeisterservice, Kontrollen, Nachweise, Protokolle und Verwaltungsdokumentation.

Die zentrale Einheit des Systems ist immer das Objekt:

`object -> module -> task_instance -> required_evidence -> protocol -> review -> archive`

## Tech Stack

- Monorepo: pnpm workspaces
- API: NestJS + Prisma + PostgreSQL
- Web: Next.js App Router
- Mobile: React Native mit Expo Router
- Storage: abstrahiert, lokal oder S3-kompatibel
- Auth: JWT Access + Refresh Token
- Validation: class-validator in API, Zod in shared package
- Kalender: als Services vorbereitet
- PDF: serverseitige Einzel-PDF-Erzeugung fuer Ticketprotokolle

## Ordnerstruktur

```text
apps/
  api/       NestJS API und Domain Services
  web/       Next.js Verwaltungsdashboard
  mobile/    React Native / Expo App
packages/
  auth/      Rollen- und Permission-Konstanten
  calendar/  ICS-Interfaces
  config/    gemeinsame Config-Werte
  database/  Prisma Client Wrapper
  pdf/       PDF-Interfaces
  storage/   Storage-Adapter
  types/     gemeinsame Enums und Typen
  ui/        gemeinsame UI-Bausteine
  utils/     Helpers
  validation/ Shared Schemas
db/
  prisma/    Prisma Schema und Seeds
infra/
  docker-compose.yml
  env-examples/
docs/
  Architektur- und Produktartefakte
```

## Voraussetzungen

- Node.js 20+
- pnpm 10+
- Docker Desktop oder lokales PostgreSQL/Redis

## Lokales Setup

1. Abhaengigkeiten installieren

```bash
pnpm install
```

2. Datenbank und Redis starten

```bash
docker compose -f infra/docker-compose.yml up -d
```

3. Env-Dateien anlegen

- `infra/env-examples/api.env.example` nach `apps/api/.env`
- `infra/env-examples/web.env.example` nach `apps/web/.env.local`
- `infra/env-examples/mobile.env.example` nach `apps/mobile/.env`

4. Prisma Client generieren

```bash
pnpm db:generate
```

5. Migrationen ausfuehren

```bash
pnpm db:migrate
```

6. Demo-Daten laden

```bash
pnpm db:seed
```

## Apps starten

API:

```bash
pnpm dev:api
```

Web:

```bash
pnpm dev:web
```

Mobile:

```bash
pnpm dev:mobile
```

Parallel API + Web:

```bash
pnpm dev
```

## Seed-Nutzer

- Superadmin: `superadmin@example.com`
- Verwaltung: `verwaltung@example.com`
- Objektverantwortlicher: `objekt@example.com`
- Vertreter: `vertretung@example.com`

Demo-Passwort fuer alle Seed-User:

- `ChangeMe123!`

## Implementierter Basisumfang

- pnpm Monorepo mit `apps/`, `packages/`, `infra/`, `db/`
- belastbares Prisma-Schema fuer objektzentrierte Kernentitaeten
- NestJS-API mit Auth, Objekten, Personen, Aufgaben, Submission/Review, Nachweisen, Dokumenten, Audit und Feed-Basis
- harte serverseitige Completion Validation pro TaskTemplate
- echte Storage-Abstraktion fuer lokal / S3-kompatibel mit signierten Download-URLs
- serverseitige Ticketprotokoll-Snapshots und Einzel-PDF-Erzeugung
- objektbezogene Data-Room-API fuer Protokolle, Nachweise, PDFs und Dokumente
- In-App-Notifications fuer Review, Freigabe, Ablehnung und Ueberfaelligkeit
- Web-Views fuer Aufgaben, Review Queue und Data Room

## Wichtige API-Pfade

- `POST /api/v1/tasks/:id/evidence`
- `POST /api/v1/tasks/:id/submissions`
- `GET /api/v1/reviews/queue`
- `POST /api/v1/reviews/submissions/:id/approve`
- `POST /api/v1/reviews/submissions/:id/reject`
- `GET /api/v1/tasks/:id/protocols`
- `POST /api/v1/protocols/:id/pdf`
- `GET /api/v1/data-room/objects/:objectId`
- `GET /api/v1/storage/download?key=...&expires=...&signature=...`

## Storage-Konfiguration

- `APP_BASE_URL`: Basis-URL fuer signierte Download-Links
- `STORAGE_DRIVER`: `local` oder spaeter `s3`
- `STORAGE_LOCAL_ROOT`: lokaler Dev-Speicherpfad relativ zu `apps/api`
- `STORAGE_SIGNING_SECRET`: Signatur-Secret fuer Download-Links

Im lokalen Dev-Setup werden Dateien unter `apps/api/.local-storage/` gespeichert. Die API arbeitet dabei aber nur mit Storage-Keys und signierten Download-Links, nicht mit fest verdrahteten lokalen Dateipfaden.

## Staging Deployment

Eine deploymentfaehige Staging-Struktur ist dokumentiert in:

- [docs/staging-deployment.md](C:\Users\rmiko\OneDrive - Capitanis Finanzhaus\5_Hausmeisterservice\app\docs\staging-deployment.md)
- [docs/staging-runbook-vercel-railway-neon-r2.md](C:\Users\rmiko\OneDrive - Capitanis Finanzhaus\5_Hausmeisterservice\app\docs\staging-runbook-vercel-railway-neon-r2.md)

Enthalten sind:

- empfohlene Managed-Architektur fuer Web/API/DB/Storage
- operatives Runbook fuer `Vercel + Railway + Neon + Cloudflare R2`
- self-hosted Docker-Staging-Alternative
- getrennte ENV-Beispiele fuer local / staging / production
- Healthcheck- und Domain-Setup

## Wichtige Architekturregeln

- kein Task ohne `objectId`
- nicht jede Person ist ein User
- Abschluss eines Tickets ist kein Boolean, sondern Ergebnis serverseitiger Validierung
- Protokolle, PDFs und Datenraum sind architektonisch vorbereitet
- Kalenderfeeds sind widerrufbar und tokenbasiert
- Auditierbarkeit ist Basisbestandteil

## Naechster sinnvoller Entwicklungsschritt

1. Sammel-PDFs und Report-Exports auf Basis der vorhandenen Snapshot-/PDF-Kette
2. Data-Room-Weboberflaeche um Detailfilter, Suche und Preview erweitern
3. echte Push-/E-Mail-Dispatcher auf die Notification-Ereignisse setzen
4. Storage-S3-/MinIO-Adapter produktiv vervollstaendigen
5. Kalenderfeed-Endpunkt und ICS-Ausgabe produktiv machen
