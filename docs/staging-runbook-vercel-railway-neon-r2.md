# Staging Runbook: Vercel + Railway + Neon + Cloudflare R2

Stand: 23. April 2026

Dieses Runbook ist die operative Schritt-fuer-Schritt-Anleitung fuer die erste online erreichbare Staging-Umgebung.

## Zielbild

- Web: Vercel
- API: Railway
- PostgreSQL: Neon
- Object Storage: Cloudflare R2
- Redis: Railway Redis

## Reihenfolge

1. Git-Repository in GitHub bereitstellen
2. Neon Staging-Datenbank anlegen
3. Cloudflare R2 Bucket und API-Keys anlegen
4. Railway Projekt fuer API und Redis anlegen
5. Railway API-ENV setzen
6. Railway API deployen
7. Staging-Migrationen und Seeds gegen Neon ausfuehren
8. Vercel Web deployen
9. Web gegen API testen
10. Mobile gegen dieselbe API testen

## 1. GitHub vorbereiten

Der einfachste Weg fuer Vercel und Railway ist ein GitHub-Repository.

Pfad des Projekts:

- `C:\Users\rmiko\OneDrive - Capitanis Finanzhaus\5_Hausmeisterservice\app`

## 2. Neon anlegen

1. In Neon ein neues Projekt anlegen:
   - Name: `hausmeisterservice`
2. Im Projekt einen Branch anlegen:
   - Name: `staging`
3. Die gepoolte Verbindungs-URL fuer `staging` kopieren.

Diese URL wird spaeter `DATABASE_URL`.

## 3. Cloudflare R2 anlegen

1. In Cloudflare R2 einen Bucket anlegen:
   - Name: `hausmeisterservice-staging`
2. Unter R2 API Tokens einen Access Key und Secret Key erzeugen.
3. Den S3-kompatiblen Endpoint notieren:
   - `https://<account-id>.r2.cloudflarestorage.com`

Diese Werte werden spaeter:

- `S3_ENDPOINT`
- `S3_BUCKET`
- `S3_ACCESS_KEY`
- `S3_SECRET_KEY`

## 4. Railway anlegen

1. In Railway ein neues Projekt anlegen:
   - Name: `hausmeisterservice-staging`
2. In diesem Projekt eine neue Service-Instanz aus GitHub anlegen.
3. Repository auswaehlen.
4. Service Source:
   - GitHub Repo
5. Root Directory:
   - `/`
6. In den Railway Variables zusaetzlich setzen:
   - `RAILWAY_DOCKERFILE_PATH=apps/api/Dockerfile`
7. Danach zusaetzlich einen Redis-Service in demselben Railway-Projekt anlegen.

## 5. Railway API-Variablen setzen

Die Vorlage dafuer ist:

- `infra/env-examples/api.staging.env.example`

In Railway beim API-Service diese Variablen setzen:

```env
APP_ENV=staging
NODE_ENV=production
PORT=3001
APP_BASE_URL=https://<railway-api-domain>
CORS_ORIGIN=https://<vercel-web-domain>
DATABASE_URL=<Neon pooled connection string>
REDIS_URL=<Railway Redis connection string>
JWT_ACCESS_SECRET=<random-64-plus-chars>
JWT_REFRESH_SECRET=<random-64-plus-chars>
JWT_ACCESS_TTL=15m
JWT_REFRESH_TTL=30d
STORAGE_DRIVER=s3
STORAGE_SIGNING_SECRET=<random-64-plus-chars>
RAILWAY_DOCKERFILE_PATH=apps/api/Dockerfile
S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET=hausmeisterservice-staging
S3_ACCESS_KEY=<Cloudflare R2 access key>
S3_SECRET_KEY=<Cloudflare R2 secret key>
```

Wichtig:

- `APP_BASE_URL` ist die oeffentliche Railway-Domain der API, ohne `/api/v1`
- `CORS_ORIGIN` ist die oeffentliche Vercel-Domain des Web-Frontends
- `DATABASE_URL` kommt aus Neon
- `REDIS_URL` kommt aus Railway Redis
- `S3_*` kommt aus Cloudflare R2

## 6. Railway API deployen

Im API-Service auf Railway:

1. Deploy starten
2. Nach dem ersten Build die Domain des Services kopieren
3. Healthcheck pruefen:

```text
https://<railway-api-domain>/api/v1/health
```

Es muss eine erfolgreiche Antwort kommen.

## 7. Migrationen und Seeds gegen Staging ausfuehren

Die Migrationen und Seeds fuehrst du lokal gegen die Neon-Staging-Datenbank aus.

### PowerShell

Im Projektordner:

```powershell
$env:DATABASE_URL="postgresql://..."
pnpm db:deploy
pnpm db:seed
```

Damit passiert:

- `pnpm db:deploy` fuehrt `prisma migrate deploy` gegen Neon aus
- `pnpm db:seed` schreibt die Seed-Daten in dieselbe Staging-Datenbank

Wichtig:

- Vor `pnpm db:seed` muss `DATABASE_URL` auf die Neon-Staging-URL zeigen
- Seeds nie versehentlich gegen Production laufen lassen

## 8. Vercel Web anlegen

1. In Vercel ein neues Projekt aus GitHub importieren
2. Repository auswaehlen
3. Framework:
   - Next.js
4. Root Directory:
   - `apps/web`
5. Build Command:
   - Standardwert lassen
6. Output Directory:
   - leer lassen

Danach in Vercel diese Variablen setzen:

```env
NEXT_PUBLIC_API_URL=https://<railway-api-domain>/api/v1
```

Die Vorlage dafuer ist:

- `infra/env-examples/web.staging.env.example`

Dann Deploy ausloesen.

## 9. Web und API verbinden

Die Verbindung ist korrekt, wenn:

- `NEXT_PUBLIC_API_URL` auf die Railway-API zeigt
- `CORS_ORIGIN` in Railway auf die Vercel-Web-Domain gesetzt ist
- `APP_BASE_URL` in Railway auf die Railway-API-Domain gesetzt ist

Beispiel:

```env
NEXT_PUBLIC_API_URL=https://hausmeisterservice-staging-api.up.railway.app/api/v1
CORS_ORIGIN=https://hausmeisterservice-staging-web.vercel.app
APP_BASE_URL=https://hausmeisterservice-staging-api.up.railway.app
```

## 10. Browser-Test

Nach dem Vercel-Deploy:

1. Vercel-Domain oeffnen
2. Login-Seite pruefen
3. Mit Seed-User einloggen
4. Dashboard pruefen
5. Objektliste pruefen
6. Objektdetail pruefen
7. Review Queue pruefen
8. Data Room pruefen

Wenn Login fehlschlaegt:

- zuerst API-Healthcheck pruefen
- dann Browser-Devtools und `CORS_ORIGIN` pruefen

## 11. Mobile gegen dieselbe Staging-API testen

Fuer die Mobile-App wird lokal ein Expo-Client gegen die online API gestartet.

In `apps/mobile/.env`:

```env
EXPO_PUBLIC_API_URL=https://<railway-api-domain>/api/v1
```

Die Vorlage ist:

- `infra/env-examples/mobile.staging.env.example`

Dann lokal:

```powershell
pnpm dev:mobile
```

Danach:

1. Expo starten
2. App auf dem Handy oder Emulator oeffnen
3. Login ausfuehren
4. Objektliste laden
5. Objektdetail laden

## 12. Variablen-Herkunft

| Variable | Setzen in | Herkunft |
| --- | --- | --- |
| `DATABASE_URL` | Railway API, lokale Shell fuer Migrate/Seed | Neon |
| `REDIS_URL` | Railway API | Railway Redis |
| `APP_BASE_URL` | Railway API | Railway API Domain |
| `CORS_ORIGIN` | Railway API | Vercel Web Domain |
| `JWT_ACCESS_SECRET` | Railway API | selbst erzeugen |
| `JWT_REFRESH_SECRET` | Railway API | selbst erzeugen |
| `STORAGE_SIGNING_SECRET` | Railway API | selbst erzeugen |
| `S3_ENDPOINT` | Railway API | Cloudflare R2 |
| `S3_REGION` | Railway API | Cloudflare R2, Wert `auto` |
| `S3_BUCKET` | Railway API | Cloudflare R2 Bucketname |
| `S3_ACCESS_KEY` | Railway API | Cloudflare R2 |
| `S3_SECRET_KEY` | Railway API | Cloudflare R2 |
| `NEXT_PUBLIC_API_URL` | Vercel Web | Railway API Domain |
| `EXPO_PUBLIC_API_URL` | lokale Mobile-App | Railway API Domain |

## 13. Typische Fehlerquellen

### 1. Falsche API-URL im Web

Falsch:

- `NEXT_PUBLIC_API_URL=https://<domain>`

Richtig:

- `NEXT_PUBLIC_API_URL=https://<domain>/api/v1`

### 2. Falsches CORS

Falsch:

- `CORS_ORIGIN=*`

Richtig:

- exakt die Vercel-Domain setzen

### 3. Migration gegen die falsche Datenbank

Vor jedem `pnpm db:deploy` und `pnpm db:seed` pruefen, dass `DATABASE_URL` auf Neon `staging` zeigt.

### 4. R2 falsch konfiguriert

Wichtig:

- `STORAGE_DRIVER=s3`
- `S3_REGION=auto`
- Endpoint ohne Bucket-Namen

### 5. Vercel ohne Root Directory

Wenn du in Vercel nicht `apps/web` als Root Directory setzt, landet Vercel am Monorepo-Root und erkennt die Next-App moeglicherweise nicht korrekt.

### 6. Railway APP_BASE_URL falsch

`APP_BASE_URL` darf nicht auf die Web-Domain zeigen. Es muss die API-Domain sein.

## 14. Smoke-Test nach Go-Live

Wenn alles online ist, pruefe in genau dieser Reihenfolge:

1. API Healthcheck
2. Web Login
3. Objektliste
4. Objektdetail
5. Taskliste
6. Submission
7. Review Queue
8. PDF-Generierung
9. Data Room
10. Mobile Login und Objektliste
