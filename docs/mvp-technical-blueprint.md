# Objektzentrierte Hausmeister-App MVP Blueprint

## 1. Executive Technical Summary

Das MVP wird als objektzentriertes Monorepo mit `Next.js` fuer Web, `React Native` mit Expo fuer Mobile und `NestJS` fuer API, Worker und Domain-Logik umgesetzt. Die zentrale Invariante lautet:

`object -> module -> task_instance -> required_evidence -> protocol -> review -> archive -> reporting`

Nicht Personen, sondern Objekte sind fachlicher Root. Jede operative Entitaet mit Aussenwirkung referenziert `object_id`.

Die kritischste technische Regel ist die serverseitige Abschlusssperre:

- ein Ticket darf nie auf `completed` wechseln, wenn das zum Aufgabentyp gehoerende Nachweisschema nicht vollstaendig erfuellt ist
- diese Validierung liegt im Backend-Domain-Layer, nicht im Frontend
- Einreichung, Review, Ablehnung, Folgeauftrag und PDF-Protokollierung werden ebenfalls serverseitig modelliert

Architektonisch wird das MVP als modularer Monolith gebaut. Das reduziert Integrationsaufwand, erlaubt aber klare Modulgrenzen fuer spaetere Extraktion. Asynchrone Jobs uebernehmen:

- wiederkehrende Aufgabenerzeugung
- Erinnerungen und Eskalationen
- PDF-Generierung
- E-Mail- und Push-Zustellung
- Imports und Hintergrundverarbeitung

Die Verwaltungsseite arbeitet objektzentriert auf Objektakte, Pruefqueue, Datenraum und Reports. Die Mobile App fokussiert Objekte, Tickets, Nachweise und Offline-Drafts.

Annahme A1:
Das MVP ist Multi-Tenant-light, also ein Mandant pro Deployment. Tenant-Isolation kann spaeter ergaenzt werden, ohne die Objektzentrierung zu aendern.

## 2. Empfohlener Tech Stack

### Mobile Frontend

- `React Native + Expo`
- Begruendung: schnelle produktionsnahe Mobile-Entwicklung, Kamera/Medien, Offline-Speicher, Push-Unterstuetzung, gute Teamproduktivitaet

### Web Frontend

- `Next.js 15 App Router + TypeScript`
- Begruendung: performante Dashboard-Seiten, Server Components fuer Listen und Reports, gute Form- und Auth-Integration

### Backend

- `NestJS + TypeScript`
- Begruendung: strukturierte Module, Guards, DTOs, Validation, OpenAPI, Queue-Integration, wartbar fuer reales B2B-MVP

### Datenbank

- `PostgreSQL`
- Begruendung: relationale Konsistenz, starke Indizierung, JSONB fuer flexible Schema-Regeln, auditierbar und reportingtauglich

### ORM

- `Prisma`
- Begruendung: hohe Entwicklergeschwindigkeit, gute Typisierung, klare Migrationspfade, passend fuer MVP-Tempo

Annahme A2:
Einige Reporting- und Audit-Queries werden spaeter SQL-nah sein; Prisma schliesst Roh-SQL nicht aus.

### Auth

- `JWT Access Token + Refresh Token + Magic Link + optional TOTP 2FA`
- Begruendung: geeignet fuer Mobile und Web, einfache Session-Erneuerung, Support fuer Admin- und Light-Login-Flows

### Storage

- `S3-kompatibler Object Storage`
- Begruendung: Bilder, PDFs, Dokumente, versionierbare Dateipfade, Presigned Upload/Download URLs

### Push

- `Firebase Cloud Messaging`
- Begruendung: Android/iOS Push fuer Expo/React Native, zentraler Push-Kanal im MVP

### Queue / Worker

- `BullMQ + Redis`
- Begruendung: Scheduler, Eskalationen, PDF-Jobs, Retry-Mechanismen, robuste Hintergrundjobs

### PDF

- `HTML Templates + Playwright/Chromium PDF Rendering`
- Begruendung: gute Kontrolle ueber Layout, wiederverwendbare Templates fuer Web und PDF

### ICS / Kalender

- `ics`-Generator oder eigene iCalendar-Serialisierung im Backend
- Begruendung: einfache Feed-Erzeugung, kein externer Dienst notwendig

### Logging

- `Pino`
- Begruendung: strukturiertes JSON-Logging, schnell, gut fuer Cloud-Stacks

### Error Monitoring

- `Sentry`
- Begruendung: API-, Web- und Mobile-Fehler an einem Ort

### Deployment

- API/Worker: `Docker` auf Fly.io, Railway, Render, ECS oder Kubernetes-light
- Web: `Vercel` oder containerisiert
- DB: gemanagtes PostgreSQL
- Redis: gemanagter Redis-Dienst

### Testing

- Unit: `Vitest`
- API Integration: `Supertest`
- E2E Web: `Playwright`
- Mobile Flows: `Detox` spaeter, MVP-zunaechst Fokus auf API und Kernflows

## 3. Projektstruktur

### Entscheidung

- Monorepo

Begruendung:

- gemeinsame Typen und Validation
- konsistente API-Contracts
- geteilte Domain-Konstanten fuer Status, Rollen, Rechte
- weniger Drift zwischen Mobile, Web und Backend

### Struktur

```text
/apps
  /api
    /src
      /modules
        /auth
        /users
        /persons
        /objects
        /object-assignments
        /object-modules
        /task-templates
        /recurring-tasks
        /task-instances
        /task-submissions
        /task-evidence
        /protocols
        /pdf-exports
        /defects
        /contracts
        /deadlines
        /waste-calendar
        /notifications
        /calendar-feeds
        /integrations
        /audit
        /reports
      /common
      /jobs
  /web
    /app
    /features
    /components
  /mobile
    /app
    /features
    /components
    /offline
/packages
  /domain
  /ui
  /types
  /validation
  /api-contracts
  /calendar
  /pdf
  /config
  /utils
/db
  /migrations
  /seeds
  schema.prisma
  schema.sql
/docs
```

### Verantwortungen

- `/apps/api`: Domain-Logik, REST API, Worker-Trigger, Auth, PDF, ICS, Audit
- `/apps/web`: Verwaltungsdashboard, Pruefqueue, Reports, Datenraum
- `/apps/mobile`: Objekt- und Ticketbearbeitung, Offline-Drafts, Foto-Upload
- `/packages/domain`: Statuswerte, Rollenmatrix, Domain-Regeln
- `/packages/ui`: gemeinsame UI-Bausteine
- `/packages/types`: DTO-Typen und Response-Typen
- `/packages/validation`: Zod-Schemas fuer Requests und Forms
- `/packages/api-contracts`: Endpunktnamen, Query-Keys, API-Interfaces
- `/packages/calendar`: ICS-Mapping und Event-Formatter
- `/packages/pdf`: PDF-Template-Modelle und Render-Helfer
- `/packages/config`: ESLint, TSConfig, Env-Schema, Tailwind-Konfiguration

## 4. Datenmodell

### Modellierungsgrundsaetze

- kein Task ohne `object_id`
- keine Evidenz ohne `task_instance_id` und `object_id`
- keine Archivdatei ohne Objektbezug
- Historie bleibt am Objekt, nicht am Mitarbeiter

### Haupttabellen

#### `users`

Zweck:
Technische Login-Entitaet fuer Web/Mobile/API.

Wichtige Felder:

- `id` UUID PK
- `person_id` FK -> persons.id nullable
- `email` unique
- `password_hash`
- `status` enum(`invited`,`active`,`blocked`,`archived`)
- `two_factor_enabled`
- `last_login_at`
- `created_at`, `updated_at`, `blocked_at`

Indizes:

- unique(`email`)
- index(`status`)

Historisierung:

- keine Soft-Delete-Loeschung, stattdessen `archived`

#### `persons`

Zweck:
Fachliche Personen, auch ohne Login.

Felder:

- `id` UUID PK
- `person_number` unique
- `kind` enum(`internal_no_login`,`employee`,`external_service`,`admin_staff`)
- `first_name`, `last_name`, `display_name`
- `email`, `phone`
- `is_active`
- `created_at`, `updated_at`

Indizes:

- unique(`person_number`)
- index(`kind`)

Historisierung:

- archivieren statt loeschen

#### `roles`

Zweck:
Basisrollen fuer Zugriffsebene.

Felder:

- `id`
- `code` unique
- `name`

#### `permissions`

Zweck:
Feingranulare Berechtigungen fuer Rollenmatrix.

Felder:

- `id`
- `code` unique
- `resource`
- `action`
- `description`

#### `role_permissions`

Zweck:
Zuordnung Rollen -> Permissions.

Felder:

- `id`
- `role_id` FK
- `permission_id` FK

Unique:

- (`role_id`,`permission_id`)

#### `user_roles`

Zweck:
Zuordnung User -> Rolle.

Felder:

- `id`
- `user_id`
- `role_id`

#### `objects`

Zweck:
Root der Objektakte.

Felder:

- `id`
- `object_number` unique
- `name`
- `address_line1`, `address_line2`
- `postal_code`, `city`, `country_code`
- `object_type`
- `status` enum(`active`,`inactive`,`archived`)
- `primary_person_id`
- `deputy_person_id`
- `internal_notes`
- `created_at`, `updated_at`, `archived_at`

Indizes:

- unique(`object_number`)
- index(`status`)
- index(`city`)

Historisierung:

- niemals hart loeschen im produktiven Betrieb

#### `object_assignments`

Zweck:
Objektbezogene Berechtigungs- und Verantwortungszuweisung.

Felder:

- `id`
- `object_id` FK
- `person_id` FK nullable
- `user_id` FK nullable
- `assignment_type` enum(`primary_responsible`,`deputy`,`administrator`,`external_provider`,`viewer`)
- `valid_from`
- `valid_until`
- `is_active`
- `created_at`

Indizes:

- index(`object_id`,`is_active`)
- index(`user_id`,`is_active`)
- index(`person_id`,`is_active`)

Historisierung:

- nicht loeschen, sondern deaktivieren

#### `object_modules`

Zweck:
Aktivierte Fachmodule je Objekt.

Felder:

- `id`
- `object_id`
- `module_code`
- `is_enabled`
- `configuration` JSONB

Unique:

- (`object_id`,`module_code`)

#### `task_templates`

Zweck:
Vorlage fuer Aufgabenarten inkl. Nachweis- und Checklistenbezug.

Felder:

- `id`
- `code` unique
- `name`
- `source_module`
- `task_type`
- `default_title`
- `default_description`
- `evidence_schema_id`
- `checklist_template_id`
- `requires_review` boolean
- `is_active`
- `created_at`, `updated_at`

Indizes:

- unique(`code`)
- index(`source_module`,`is_active`)

#### `recurring_tasks`

Zweck:
Objektbezogene Generator-Regel fuer wiederkehrende Aufgaben.

Felder:

- `id`
- `object_id`
- `task_template_id`
- `source_module`
- `title_override`
- `description_override`
- `recurrence_rule`
- `timezone`
- `assigned_person_id`
- `assigned_user_id`
- `starts_at`, `ends_at`
- `next_run_at`
- `escalation_policy` JSONB
- `is_active`
- `created_at`, `updated_at`

Indizes:

- index(`object_id`,`is_active`)
- index(`next_run_at`)

#### `task_checklist_templates`

Zweck:
Versionierte Checklisten-Vorlagen.

Felder:

- `id`
- `code`
- `version`
- `name`
- `scope`
- `is_active`

Unique:

- (`code`,`version`)

#### `task_checklist_items`

Zweck:
Einzelne Felder/Fragen einer Checkliste.

Felder:

- `id`
- `template_id`
- `item_key`
- `label`
- `item_type` enum(`checkbox`,`text`,`select`,`number`,`date`,`time`,`photo`,`signature`,`voice_note`)
- `is_required`
- `options` JSONB
- `sort_order`
- `rules` JSONB

Indizes:

- index(`template_id`,`sort_order`)

#### `task_instances`

Zweck:
Konkretes Ticket oder konkrete Aufgabe.

Felder:

- `id`
- `task_number` unique
- `object_id`
- `task_template_id`
- `recurring_task_id`
- `source_type`
- `task_type`
- `title`
- `description`
- `status` enum(`planned`,`open`,`in_progress`,`evidence_incomplete`,`submitted_for_review`,`completed`,`rejected_rework_required`,`not_possible_reported`,`overdue`,`cancelled`)
- `area_label`
- `planned_for`
- `due_at`
- `assigned_person_id`
- `assigned_user_id`
- `actual_person_id`
- `requires_review`
- `submitted_at`
- `completed_at`
- `cancelled_at`
- `not_possible_reason_code`
- `created_at`, `updated_at`

Indizes:

- unique(`task_number`)
- index(`object_id`,`status`)
- index(`assigned_user_id`,`status`)
- index(`due_at`,`status`)
- index(`recurring_task_id`)

Historisierung:

- Statusaenderungen niemals ueberschreiben ohne History

#### `task_status_history`

Zweck:
Append-only Historie aller Statuswechsel.

Felder:

- `id`
- `task_instance_id`
- `from_status`
- `to_status`
- `changed_by_user_id`
- `changed_by_person_id`
- `reason_code`
- `comment`
- `created_at`

Indizes:

- index(`task_instance_id`,`created_at`)

#### `task_submissions`

Zweck:
Snapshot einer Einreichung inklusive Validierungsergebnis.

Felder:

- `id`
- `task_instance_id`
- `submitted_by_user_id`
- `submitted_by_person_id`
- `submission_type` enum(`review_request`,`direct_completion`,`not_possible`)
- `validation_result` JSONB
- `comment`
- `submitted_at`
- `review_status` enum(`pending`,`approved`,`rejected`,`not_required`)
- `reviewed_by_user_id`
- `reviewed_at`

Indizes:

- index(`task_instance_id`,`submitted_at`)
- index(`review_status`)

Historisierung:

- append-only

#### `task_evidence`

Zweck:
Alle Nachweisartefakte, inkl. Fotos und Kommentare.

Felder:

- `id`
- `task_instance_id`
- `object_id`
- `submission_id` nullable
- `evidence_type` enum(`photo`,`checklist`,`comment`,`timestamp`,`signature`,`voice_note`,`document`,`location_confirmation`,`result_field`)
- `photo_kind` enum(`before`,`after`,`defect`,`proof`,`additional`) nullable
- `checklist_item_id` nullable
- `document_id` nullable
- `storage_key` nullable
- `file_name` nullable
- `mime_type` nullable
- `file_size_bytes` nullable
- `comment_text` nullable
- `value_json` JSONB nullable
- `captured_at`
- `uploaded_by_person_id`
- `uploaded_by_user_id`
- `created_at`

Indizes:

- index(`task_instance_id`,`evidence_type`)
- index(`object_id`,`created_at`)
- index(`photo_kind`)

#### `task_protocols`

Zweck:
Versionierte Protokoll-Snapshots fuer Ticket- oder Sammelprotokolle.

Felder:

- `id`
- `object_id`
- `task_instance_id` nullable
- `protocol_number`
- `protocol_type` enum(`ticket`,`object_period`,`person_period`,`task_type_period`)
- `version_number`
- `status_snapshot`
- `protocol_data` JSONB
- `generated_from_submission_id` nullable
- `created_by_user_id`
- `created_at`

Indizes:

- unique(`protocol_number`,`version_number`)
- index(`object_id`,`protocol_type`,`created_at`)
- index(`task_instance_id`)

Historisierung:

- versionieren, nie ueberschreiben

#### `pdf_exports`

Zweck:
Job- und Speicherstatus fuer PDF-Ausgaben.

Felder:

- `id`
- `object_id`
- `task_instance_id` nullable
- `protocol_id` nullable
- `export_type`
- `status` enum(`queued`,`rendering`,`completed`,`failed`)
- `storage_key`
- `file_name`
- `requested_by_user_id`
- `created_at`
- `finished_at`
- `error_message`

Indizes:

- index(`object_id`,`created_at`)
- index(`status`)

#### `defects`

Zweck:
Mobile Maengel und Stoerungen am Objekt.

Felder:

- `id`
- `object_id`
- `title`
- `description`
- `priority` enum(`low`,`medium`,`high`,`critical`)
- `status` enum(`open`,`in_review`,`assigned`,`resolved`,`cancelled`)
- `reported_by_person_id`
- `assigned_person_id`
- `linked_task_instance_id`
- `created_at`, `updated_at`

Indizes:

- index(`object_id`,`status`)
- index(`priority`,`status`)

#### `contracts`

Zweck:
Objektbezogene Vertragsverwaltung.

Felder:

- `id`
- `object_id`
- `title`
- `partner_name`
- `starts_on`
- `ends_on`
- `notice_period_days`
- `auto_renewal`
- `status`
- `details` JSONB
- `created_at`, `updated_at`

Indizes:

- index(`object_id`)
- index(`ends_on`)

#### `deadlines`

Zweck:
Fristen aus Vertraegen oder sonstigen Pflichten.

Felder:

- `id`
- `object_id`
- `contract_id` nullable
- `title`
- `due_at`
- `reminder_policy` JSONB
- `status` enum(`open`,`due_soon`,`overdue`,`done`,`cancelled`)
- `created_at`, `updated_at`

Indizes:

- index(`object_id`,`due_at`)
- index(`status`,`due_at`)

#### `waste_calendar_events`

Zweck:
Muelltermine, importiert oder manuell gepflegt.

Felder:

- `id`
- `object_id`
- `event_type` enum(`rest`,`paper`,`yellow`,`bio`,`special`)
- `source` enum(`manual`,`import`,`api`)
- `starts_at`
- `ends_at`
- `is_confirmed`
- `metadata` JSONB
- `created_at`, `updated_at`

Indizes:

- index(`object_id`,`starts_at`)
- index(`source`)

#### `notifications`

Zweck:
Benachrichtigungs-Entitaet fuer Push, Mail, In-App.

Felder:

- `id`
- `object_id` nullable
- `task_instance_id` nullable
- `recipient_user_id`
- `type`
- `channel` enum(`push`,`email`,`in_app`)
- `status` enum(`queued`,`sent`,`failed`,`read`)
- `payload` JSONB
- `scheduled_for`
- `sent_at`
- `created_at`

Indizes:

- index(`recipient_user_id`,`status`)
- index(`scheduled_for`,`status`)

#### `documents`

Zweck:
Objektbezogene Dokumente und Archivdateien.

Felder:

- `id`
- `object_id`
- `task_instance_id` nullable
- `defect_id` nullable
- `contract_id` nullable
- `category` enum(`contract`,`protocol`,`evidence`,`report`,`general`,`manual`,`deadline_attachment`)
- `title`
- `storage_key`
- `file_name`
- `mime_type`
- `file_size_bytes`
- `version_number`
- `archive_status` enum(`active`,`superseded`,`archived`)
- `uploaded_by_user_id`
- `created_at`

Indizes:

- index(`object_id`,`category`,`created_at`)
- index(`archive_status`)

Historisierung:

- versionieren statt ueberschreiben

#### `calendar_feeds`

Zweck:
Widerrufbare ICS-Feeds.

Felder:

- `id`
- `user_id` nullable
- `object_id` nullable
- `category` nullable
- `secret_token_hash`
- `token_hint`
- `is_active`
- `last_accessed_at`
- `revoked_at`
- `created_at`

Indizes:

- index(`user_id`,`is_active`)
- index(`object_id`,`is_active`)

Sicherheit:

- Token nur gehasht speichern

#### `integrations`

Zweck:
Konfiguration externer Adapter.

Felder:

- `id`
- `provider`
- `object_id` nullable
- `status`
- `configuration` JSONB
- `created_at`, `updated_at`

#### `audit_logs`

Zweck:
Revisionsnahe Nachvollziehbarkeit.

Felder:

- `id`
- `actor_user_id`
- `actor_person_id`
- `object_id` nullable
- `entity_type`
- `entity_id`
- `action`
- `metadata` JSONB
- `created_at`

Indizes:

- index(`object_id`,`created_at`)
- index(`entity_type`,`entity_id`)
- index(`actor_user_id`,`created_at`)

Append-only:

- nie editieren oder loeschen

#### `system_settings`

Zweck:
Tenantweite oder deploymentweite Einstellungen.

Felder:

- `key` PK
- `value` JSONB
- `updated_at`
- `updated_by_user_id`

### Historisierung

Pflicht-historisiert:

- task_status_history
- task_submissions
- task_protocols
- audit_logs
- documents versioniert
- object_assignments nicht loeschen, nur deaktivieren

### Archivieren vs. Loeschen

Archivieren:

- objects
- users
- persons
- tasks
- documents
- protocols
- contracts

Hart loeschen nur fuer:

- fehlgeschlagene temporaere Upload-Fragmente
- abgebrochene ungenutzte Magic-Link Tokens
- technische Cache-Daten

## 5. Rollen & Rechte

### Zugriffsmodell

RBAC + objektbezogene ABAC-Regeln:

- Rolle definiert Grundrechte
- Objektzuweisung und Zeitfenster definieren effektiven Zugriff
- Externe erhalten zusaetzlich Aufgaben-Scope

### Rollenmatrix

| Aktion | Superadmin | Verwaltung | Objektverantwortlicher | Vertreter | Externer Dienstleister | Interne Person ohne Login |
|---|---|---|---|---|---|---|
| Objekte lesen | alle | freigegebene | zugewiesene | zeitlich zugewiesene | nur freigegebene Objektinfos | kein Direktzugriff |
| Objekte anlegen/bearbeiten | ja | ja | nein | nein | nein | nein |
| Objektmodule aendern | ja | ja | nein | nein | nein | nein |
| Aufgaben lesen | alle | freigegebene | zugewiesene Objekte | Vertretungsobjekte | nur freigegebene Aufgaben | kein Direktzugriff |
| Aufgaben anlegen | ja | ja | eingeschraenkt manuell | eingeschraenkt | nein | nein |
| Aufgaben bearbeiten | ja | ja | ja | ja | nur eigene freigegebene | nein |
| Nachweise hochladen | ja | ja | ja | ja | ja fuer freigegebene | nein |
| Ticket zur Pruefung einreichen | ja | ja | ja | ja | ja sofern erlaubt | nein |
| Ticket abschliessen | ja | ja | ja bei freigegebener Aufgabenart | ja waehrend Vertretung | nur wenn Aufgabenart extern abschliessbar | nein |
| Ticket pruefen/freigeben | ja | ja | nein | nein | nein | nein |
| PDF exportieren | ja | ja | eingeschraenkt objektbezogen | nein | nein | nein |
| Datenraum sehen | alle | freigegebene | begrenzt objektbezogene operative Dokumente | begrenzt | stark begrenzt | nein |
| Kalenderfeeds erzeugen | ja | ja | eigener Feed falls erlaubt | nein | nein | nein |
| Kalenderfeeds widerrufen | ja | ja | eigenen Feed widerrufen | nein | nein | nein |
| Benutzer sperren | ja | Verwaltung eingeschraenkt | nein | nein | nein | nein |
| Audit Logs sehen | ja | eingeschraenkt | nein | nein | nein | nein |

### Vertretung

- basiert auf `object_assignments.valid_from/valid_until`
- Rechte automatisch aktiv/inaktiv je Zeitraum
- offene Aufgaben koennen bei Vertretungsbeginn neu geroutet werden

### Externe Dienstleister

- erhalten nie globale Objektlisten
- sehen nur freigegebene Aufgaben
- keine Einsicht in interne Notizen, Vertragsanlagen oder breite Objektakte

### Interne Person ohne Login

- existiert nur als `person`
- kann zugewiesen, geplant und historisiert werden
- spaetere Umwandlung zu `user` behaelt Identitaet

## 6. API Design

### Grundregeln

- Prefix `/api/v1`
- JSON fuer Standardoperationen
- Multipart oder Presigned Upload fuer Dateien
- serverseitige Objekt- und Rollenguards bei jedem Detailendpunkt

### Auth

- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `POST /auth/magic-link/request`
- `POST /auth/magic-link/consume`
- `POST /auth/password/reset/request`
- `POST /auth/password/reset/confirm`
- `POST /auth/2fa/setup`
- `POST /auth/2fa/verify`

### Users

- `GET /users`
- `POST /users`
- `GET /users/:id`
- `PATCH /users/:id`
- `POST /users/:id/block`
- `POST /users/:id/unblock`
- `POST /users/:id/archive`

### Persons

- `GET /persons`
- `POST /persons`
- `GET /persons/:id`
- `PATCH /persons/:id`
- `POST /persons/:id/convert-to-user`

### Objects

- `GET /objects`
- `POST /objects`
- `GET /objects/:id`
- `PATCH /objects/:id`
- `POST /objects/:id/archive`
- `GET /objects/:id/overview`
- `GET /objects/:id/history`
- `GET /objects/:id/documents`
- `GET /objects/:id/protocols`

### Object Assignments

- `GET /objects/:id/assignments`
- `POST /objects/:id/assignments`
- `PATCH /object-assignments/:id`
- `POST /object-assignments/:id/revoke`

### Modules

- `GET /objects/:id/modules`
- `PUT /objects/:id/modules`

### Task Templates

- `GET /task-templates`
- `POST /task-templates`
- `GET /task-templates/:id`
- `PATCH /task-templates/:id`

### Recurring Tasks

- `GET /objects/:id/recurring-tasks`
- `POST /objects/:id/recurring-tasks`
- `GET /recurring-tasks/:id`
- `PATCH /recurring-tasks/:id`
- `POST /recurring-tasks/:id/pause`
- `POST /recurring-tasks/:id/resume`

### Task Instances

- `GET /tasks`
- `POST /tasks`
- `GET /tasks/:id`
- `PATCH /tasks/:id`
- `POST /tasks/:id/start`
- `POST /tasks/:id/request-review`
- `POST /tasks/:id/complete`
- `POST /tasks/:id/reject`
- `POST /tasks/:id/cancel`
- `POST /tasks/:id/not-possible`
- `POST /tasks/:id/create-follow-up`
- `GET /tasks/:id/history`

### Task Submissions

- `GET /tasks/:id/submissions`
- `POST /tasks/:id/submissions`
- `POST /task-submissions/:id/review/approve`
- `POST /task-submissions/:id/review/reject`

### Task Evidence Uploads

- `GET /tasks/:id/evidence`
- `POST /tasks/:id/evidence/presign`
- `POST /tasks/:id/evidence`
- `POST /tasks/:id/evidence/checklist`
- `POST /tasks/:id/evidence/comment`
- `POST /tasks/:id/evidence/validate`

### Protocol Generation

- `GET /tasks/:id/protocol`
- `POST /tasks/:id/protocol/generate`
- `GET /protocols/:id`

### PDF Export

- `POST /protocols/:id/pdf`
- `POST /pdf-exports`
- `GET /pdf-exports/:id`

### Defects

- `GET /objects/:id/defects`
- `POST /objects/:id/defects`
- `GET /defects/:id`
- `PATCH /defects/:id`
- `POST /defects/:id/create-task`

### Contracts

- `GET /objects/:id/contracts`
- `POST /objects/:id/contracts`
- `GET /contracts/:id`
- `PATCH /contracts/:id`

### Deadlines

- `GET /objects/:id/deadlines`
- `POST /objects/:id/deadlines`
- `PATCH /deadlines/:id`

### Waste Calendar

- `GET /objects/:id/waste-calendar`
- `POST /objects/:id/waste-calendar/import`
- `POST /objects/:id/waste-calendar/events`
- `PATCH /waste-calendar-events/:id`

### Notifications

- `GET /notifications`
- `PATCH /notifications/:id/read`
- `POST /notifications/test`

### Calendar Feeds

- `GET /calendar-feeds`
- `POST /calendar-feeds`
- `POST /calendar-feeds/:id/revoke`
- `GET /calendar/feed/:token.ics`

### Audit Logs

- `GET /audit-logs`

### Integrations

- `GET /integrations`
- `POST /integrations`
- `PATCH /integrations/:id`
- `POST /integrations/:id/test`

### Beispiel: Abschluss-Endpunkt

`POST /tasks/:id/complete`

Serverablauf:

1. Task laden und Zugriff pruefen
2. Statuswechsel pruefen
3. Nachweisschema laden
4. alle Evidence + Checklist-Responses aggregieren
5. harte Validierung ausfuehren
6. bei Fehlern `422 EVIDENCE_VALIDATION_FAILED`
7. bei Erfolg Submission + Statuswechsel + Protokoll-Snapshot + PDF-Job anlegen

Beispiel-Response bei Fehler:

```json
{
  "code": "EVIDENCE_VALIDATION_FAILED",
  "taskId": "tsk_123",
  "missing": [
    { "type": "photo", "photoKind": "proof", "required": 2, "actual": 1 },
    { "type": "checklist", "field": "stairs_clean", "required": true, "actual": false }
  ]
}
```

## 7. Workflows & State Machine

### Statusmodell

```text
planned -> open -> in_progress -> submitted_for_review -> completed
                            \-> evidence_incomplete
                            \-> not_possible_reported
submitted_for_review -> rejected_rework_required -> in_progress
open|in_progress -> overdue
open|in_progress -> cancelled
```

### Workflow 1: Wiederkehrende Aufgabe entsteht automatisch

1. Scheduler-Job `jobs.recurring-task.generate` liest aktive `recurring_tasks`
2. prueft `next_run_at`
3. erzeugt `task_instances`
4. schreibt `task_status_history`
5. legt Benachrichtigungen fuer Zustaendige an

### Workflow 2: Hausmeister oeffnet Ticket

1. Mobile/Web ruft `POST /tasks/:id/start`
2. Backend prueft Zugriff und gueltige Objektzuweisung
3. Task wechselt auf `in_progress`
4. History-Eintrag wird erzeugt

### Workflow 3: Checkliste wird ausgefuellt

1. Client laedt `task_checklist_template`
2. Antworten lokal erfassen
3. online direkt oder spaeter synchronisieren
4. Backend speichert strukturierte Antwortdaten

### Workflow 4: Fotos werden hochgeladen

1. Client fordert Presigned Upload an
2. Datei geht in S3
3. Client bestaetigt Upload mit Metadaten
4. Backend erzeugt `task_evidence` mit `photo_kind`, `captured_at`, `uploaded_by_*`

### Workflow 5: Protokoll wird erzeugt

1. bei Submission oder Completion wird Snapshot gebaut
2. `task_protocols` versioniert gespeichert
3. PDF-Export optional/automatisch als Job gestartet

### Workflow 6: Ticket wird zur Pruefung eingereicht

1. Client ruft `POST /tasks/:id/request-review`
2. Backend validiert Mindestnachweise
3. bei Erfolg `submitted_for_review`
4. Verwaltung wird benachrichtigt

### Workflow 7: Verwaltung gibt frei oder lehnt ab

1. Verwaltung oeffnet Pruefqueue
2. `POST /task-submissions/:id/review/approve` oder `.../reject`
3. Freigabe erzeugt `completed`
4. Ablehnung setzt `rejected_rework_required`, optional Folgeauftrag

### Workflow 8: PDF wird archiviert

1. Worker rendert PDF
2. PDF landet im Object Storage
3. `pdf_exports.status = completed`
4. `documents`-Eintrag fuer Datenraum erzeugen

### Workflow 9: Folgeauftrag wird erzeugt

1. bei Ablehnung oder `not_possible`
2. Domain-Regel prueft Folgeauftrag-Option
3. neue `task_instance` mit Referenz auf Ursprung erzeugen

### Unvollstaendiger Nachweis

- Status bleibt `evidence_incomplete` oder Request wird mit `422` abgelehnt
- fehlende Felder werden maschinenlesbar zurueckgegeben

### Nichterledigung

- `POST /tasks/:id/not-possible`
- Pflicht: `reason_code` + `comment`
- optional Folgeauftrag + Benachrichtigung Verwaltung

### Offline-Erfassung

- lokale Draft-Task und Draft-Evidence
- Status `locally_pending_sync` nur clientseitig
- serverseitiger Statuswechsel erfolgt erst nach Sync und Validierung

### Objektwechsel des Bearbeiters

- offene Aufgaben bleiben am Objekt
- Zuweisung wird neu berechnet
- alte Zugriffe verfallen
- neuer Verantwortlicher sieht dieselben offenen Tasks

### Vertreterfall

- Vertreterassignment wird zeitlich aktiv
- Aufgabenlisten und Kalender werden neu gefiltert
- Benachrichtigungen gehen an Vertreter

## 8. Abschlusssperren-Logik

### Ort der Logik

- Backend Domain Layer
- konkret: `TaskCompletionService` + `EvidenceValidationService`

### Domain Rules

1. `completed` nur, wenn `EvidenceValidationResult.isComplete = true`
2. Pflichtfotos werden nach `photo_kind` und Mindestanzahl gezaehlt
3. Pflichtchecklisten muessen alle erforderlichen Items erfuellen
4. Pflichtkommentare muessen nichtleer und nicht nur whitespace sein
5. bedingte Regeln muessen auf Basis von Checklist-Responses evaluiert werden
6. `not_possible` benoetigt `reason_code` + `comment`
7. Aufgaben mit `requires_review=true` werden nicht direkt abgeschlossen, sondern erst eingereicht

### Pseudocode

```ts
type ValidationError =
  | { type: 'photo_missing'; photoKind: string; required: number; actual: number }
  | { type: 'checklist_missing'; itemKey: string }
  | { type: 'comment_missing'; field: string }
  | { type: 'result_field_missing'; key: string }
  | { type: 'timestamp_missing'; key: string };

function validateEvidence(task: TaskInstance, schema: EvidenceSchema, evidence: TaskEvidence[], checklist: ChecklistResponse): ValidationResult {
  const errors: ValidationError[] = [];

  for (const rule of schema.requiredFields) {
    if (rule.type === 'photo') {
      const count = evidence.filter(e => e.evidenceType === 'photo' && e.photoKind === rule.photoKind).length;
      if (count < rule.min) errors.push({ type: 'photo_missing', photoKind: rule.photoKind, required: rule.min, actual: count });
    }

    if (rule.type === 'checklist') {
      if (!checklist) errors.push({ type: 'checklist_missing', itemKey: 'all' });
      for (const item of schema.requiredChecklistItems ?? []) {
        if (!isChecklistItemSatisfied(checklist, item)) {
          errors.push({ type: 'checklist_missing', itemKey: item.itemKey });
        }
      }
    }

    if (rule.type === 'comment') {
      const comment = evidence.find(e => e.evidenceType === 'comment' && e.valueJson?.role === rule.role);
      if (!comment?.commentText?.trim()) errors.push({ type: 'comment_missing', field: rule.role });
    }
  }

  for (const conditional of schema.conditionalFields ?? []) {
    if (conditionMatches(checklist, conditional.when)) {
      for (const extra of conditional.require) {
        applyConditionalRule(extra, evidence, checklist, errors);
      }
    }
  }

  return { isComplete: errors.length === 0, errors };
}

async function completeTask(taskId: string, actor: Actor) {
  const task = await taskRepo.getForCompletion(taskId);
  assertCanAccess(actor, task.objectId);
  assertStatusTransitionAllowed(task.status, 'completed');

  const schema = await evidenceSchemaRepo.getForTask(task);
  const evidence = await evidenceRepo.listByTask(task.id);
  const checklist = await checklistRepo.getLatestByTask(task.id);

  const result = validateEvidence(task, schema, evidence, checklist);
  if (!result.isComplete) throw new EvidenceValidationError(result.errors);

  if (task.requiresReview) {
    return submitForReview(task, actor, result);
  }

  return finalizeCompletion(task, actor, result);
}
```

### Review/Freigabe-Modell

- `requires_review = false`: gueltige Nachweise -> direkter Abschluss
- `requires_review = true`: gueltige Nachweise -> `submitted_for_review`
- Freigabe durch Verwaltung/Superadmin -> `completed`
- Ablehnung -> `rejected_rework_required`

## 9. Protokoll-/PDF-Engine

### Wann wird ein Protokoll erzeugt

- bei `request-review`
- bei `complete`
- optional bei `not_possible`
- bei Sammelreports on-demand

### Versionierung

- `task_protocols.version_number`
- jeder relevante Snapshot erzeugt neue Version, nie overwrite

### Ticketprotokoll vs Sammelprotokoll

- Ticketprotokoll: 1 Task, vollständiger Snapshot
- Sammelprotokoll: gefilterte Menge nach Objekt, Zeitraum, Person oder Aufgabenart

### Metadaten

- Ticketnummer
- Objektdaten
- Bereich
- Aufgabenart
- geplanter/tatsaechlicher Bearbeiter
- Zeiten
- Checklistenergebnisse
- Kommentare
- Foto-Referenzen
- Defekt-/Folgeauftragshinweise
- Statushistorie
- Submission-/Review-Infos

### Fotoeinbettung

- im Protokoll JSON: Referenz auf `documents`/`task_evidence`
- im PDF: gerenderte Vorschaubilder aus signierten internen Download-URLs

### Datenfluss

1. Domain Service baut Snapshot
2. `task_protocols` speichert JSON
3. PDF-Job `jobs.pdf.render-protocol` queued
4. Worker rendert HTML -> PDF
5. PDF in Storage
6. `pdf_exports` update
7. `documents`-Eintrag im Datenraum

### Speicherlogik

Storage-Key-Schema:

```text
objects/{objectNumber}/protocols/{year}/{protocolNumber}_v{version}.pdf
objects/{objectNumber}/evidence/{taskNumber}/{fileName}
objects/{objectNumber}/reports/{year}/{reportType}_{from}_{to}.pdf
```

### Dateibenennung

- Ticket-PDF: `OBJ-0001_TSK-2026-00123_PROTOCOL_v1.pdf`
- Monatsreport: `OBJ-0001_MONTHLY_2026-04_v1.pdf`

### Sync oder Async

- asynchron per Queue

Begruendung:

- PDF darf keine API-Requests blockieren
- Bilder und Rendering sind fehleranfaellig und retry-beduerftig

## 10. Datenraum-Architektur

### Objektbezogene Archivstruktur

Virtuelle Ordnerlogik:

```text
Objekt
  /tasks
  /protocols
  /cleaning-evidence
  /maintenance-evidence
  /waste-evidence
  /defects
  /contracts
  /deadlines
  /reports
  /general-documents
```

### Verwaltungszugriff

- Datenraum-UI liest `documents`, `task_protocols`, `pdf_exports`
- Filter auf Objekt, Kategorie, Zeitraum, Bearbeiter, Aufgabenart, Status

### Gespeicherte Metadaten

- object_id
- category
- source entity (`task_instance_id`, `contract_id`, `defect_id`)
- version_number
- archive_status
- created_at
- uploaded_by
- mime_type
- tags optional spaeter

### Versionen

- Dokumente mit gleicher fachlicher Identitaet erhalten `version_number`
- alte Version `superseded`, bleibt aber lesbar fuer Verwaltung

### Archivstatus

- `active`
- `superseded`
- `archived`

## 11. Kalender-/ICS-Konzept

### In-App Kalender

Ansichten:

- Tag
- Woche
- Monat
- Liste

Eventquellen:

- task_instances
- waste_calendar_events
- deadlines
- spaeter externe Sync-Events

### Feed-Typen

- pro Nutzer
- pro Objekt
- optional pro Kategorie

### Token-Erzeugung

1. kryptographisch zufaelligen Token erzeugen
2. nur Hash in DB speichern
3. Klartext nur einmal im Response zur Anzeige

### Widerruf

- `calendar_feeds.is_active = false`
- `revoked_at` setzen
- alle folgenden Zugriffe liefern `404`

### Event-Mapping

- Aufgabe -> `VEVENT` mit Due/Planned Date, Titel, Objektname, Status-Hinweis
- Muelltermin -> `VEVENT` mit Muellart und Objekt
- Wartung -> `VEVENT` mit Wartungsart, Faelligkeit, Objekt
- Frist -> `VEVENT` mit Deadline-Titel

### Datenschutz

- Feed nur fuer berechtigte Inhalte
- minimale Daten im Summary
- interne Notizen nie im Feed
- widerrufbare Token
- optional tenantweite Einstellung: nur Titel + Ort, keine Kommentare

### Manuelle und importierte Termine parallel

- `waste_calendar_events.source` unterscheidet Ursprung
- Kollisionen werden im UI markiert, nicht blind ueberschrieben

### Externe Kalender

- Outlook, Google, Apple werden ueber ICS konsumiert
- echtes bidirektionales Sync nicht im MVP, aber Integrationslayer vorbereitet

## 12. Integrationsstrategie

### Strategie

- einheitlicher Adapter-Layer im Backend
- MVP fest eingebaut:
  - E-Mail
  - Push
  - ICS
  - Storage Upload
  - CSV Import/Export
- spaeter per Provider-Adapter:
  - Outlook/M365
  - Google Calendar
  - OneDrive/SharePoint
  - Google Drive/Dropbox
  - ERP/Property-Systeme

### Adapter-Konzept

Interfaces:

- `MailAdapter`
- `PushAdapter`
- `CalendarFeedAdapter`
- `StorageAdapter`
- `CsvImportAdapter`
- `ExternalCalendarSyncAdapter`

### Webhooks

MVP:

- keine offenen inbound Webhooks als Kernfunktion
- intern vorbereiten fuer spaetere Provider

Spaeter:

- Calendar change notifications
- Storage callbacks
- ERP task imports

### Import/Export

- CSV Import fuer Objekte, Personen, Deadlines, Waste Events
- CSV Export fuer Reports und Archivlisten
- Imports laufen asynchron und schreiben Audit Logs

## 13. Mobile App Struktur

### Navigation

- Auth Stack
- Main Tabs:
  - Start
  - Objekte
  - Kalender
  - Benachrichtigungen
  - Profil

### Hauptscreens

#### Login

- E-Mail/Passwort
- Magic Link
- Passwort vergessen

Aktionen:

- login
- magic link anfordern

#### Startseite

- meine Objekte
- heute faellige Aufgaben
- ueberfaellige Aufgaben
- neue Maengel
- naechste Termine
- Sync-Status

#### Objektliste

- Kartenliste mit Ampelstatus
- Suchfeld
- Filter nach Status und Verantwortlichkeit

#### Objektdetail

- Objektinfos
- heutige Aufgaben
- Reinigungsplan
- Wartungsplan
- Muelltermine
- offene Maengel
- letzte Protokolle
- Kontakte
- Dokumente

Aktionen:

- Aufgabe oeffnen
- Mangel melden
- Dokument ansehen

#### Aufgabenliste

- gefiltert nach Objekt / heute / ueberfaellig / offen
- Status-Chips

#### Ticketdetail

- Titel, Beschreibung, Objekt, Bereich
- Pflichtnachweisstatus
- Checkliste
- Fotos
- Kommentare
- Protokollvorschau
- Buttons:
  - Starten
  - Zur Pruefung einreichen
  - Abschliessen
  - Nicht moeglich
  - Folgeauftrag anlegen

#### Nachweis-/Fotoerfassung

- Kamera
- Bildupload
- Auswahl Fototyp
- Kommentar
- Uploadstatus

#### Maengelmeldung

- Objekt
- Titel
- Beschreibung
- Prioritaet
- Foto
- Bereich

#### Kalender

- Tag/Woche/Monat/Liste
- Filter nach Objekt, Kategorie, Meine Aufgaben

#### Benachrichtigungen

- Push/In-App Liste
- Deep Links zu Objekt oder Task

#### Profil/Settings

- Nutzerinfo
- aktive Feeds
- Logout
- Sync-Status
- Offline-Warteschlange

### UX-Prinzipien

- grosse primäre Buttons
- Pflichtnachweisanzeige immer sichtbar
- Offline- und Upload-Indikatoren prominent
- moeglichst wenig freieingabe, viele Vorlagen

## 14. Web Dashboard Struktur

### Seitenbaum

- `/dashboard`
- `/objects`
- `/objects/:id`
- `/tasks`
- `/reviews`
- `/calendar`
- `/data-room`
- `/reports`
- `/persons`
- `/users`
- `/roles`
- `/integrations`
- `/audit`
- `/settings`

### Admin-Sichten

- Benutzerverwaltung
- Rollenverwaltung
- Integrationen
- Audit
- Systemeinstellungen

### Verwaltungssichten

- Objektverwaltung
- Plan-/Modulverwaltung
- Pruefqueue
- Vertrage/Fristen
- Datenraum
- Reports

### Essenzielle Listen/Filter

#### Objektliste

- Suche
- Objektstatus
- Ampel
- Verantwortlicher
- Modulfiter

#### Aufgabenliste

- Objekt
- Status
- Faelligkeit
- Aufgabenart
- Bearbeiter
- Review erforderlich

#### Review Queue

- eingereicht seit
- Objekt
- Bearbeiter
- Aufgabenart
- Validierungsstatus

#### Datenraum

- Objekt
- Kategorie
- Zeitraum
- Bearbeiter
- Dateityp
- Protokolltyp

### Objekt-Detailstruktur

Tabs:

- Uebersicht
- Stammdaten
- Zustaendigkeiten
- Module
- Reinigungsplaene
- Wartungsplaene
- Muellkalender
- Aufgaben
- Maengel
- Vertraege/Fristen
- Dokumente
- Historie

## 15. Offline-Strategie

### Lokal cachen

- sichtbare Objektliste
- Objektkerndaten
- meine offenen und heutigen Aufgaben
- Checklist-Templates
- ungesendete Draft-Kommentare
- ungesendete Foto-/Dokument-Uploads

### Upload-Puffer

- lokale Queue `pending_uploads`
- jeder Upload hat Status:
  - `queued`
  - `uploading`
  - `uploaded`
  - `failed`

### Konfliktsynchronisation

- server ist source of truth fuer finalen Status
- Mobile pusht Drafts/Evidence
- bei Konflikt:
  - Evidence kann idempotent nachgereicht werden
  - finaler Abschluss wird serverseitig neu validiert
  - Task mit inzwischen entzogenem Zugriff wird lokal read-only

### Sync-Verhalten

- Hintergrundsync bei Netz
- manueller Retry moeglich
- visuelle Badges fuer `nicht synchronisiert`

### Nutzerfeedback

- Ticketdetail zeigt:
  - `offline erfasst`
  - `warte auf upload`
  - `an server gesendet`
  - `abschluss noch nicht bestaetigt`

## 16. DSGVO/Security Architektur

### Besonders schuetzenswerte Daten

- Personenstammdaten
- Login-Daten
- Fotos mit Objektbezug
- Kommentare mit Mieter-/Zugangsbezug
- Vertragsunterlagen
- Audit-Spuren

### Technische Schutzmassnahmen

- TLS in Transit
- verschluesselter Object Storage
- gehashte Feed-Tokens
- JWT kurzlebig, Refresh kontrolliert
- rollen- und objektbezogene Guards
- Presigned URLs kurzlebig
- Session-Invalidierung bei Sperre

### Data Minimization

- Mobile sieht nur zugewiesene Objekte
- Externe sehen nur freigegebene Aufgaben
- ICS-Feeds enthalten Minimaldaten
- keine dauerhafte Standortueberwachung

### Auditierbare Admin-Aktionen

- Benutzer anlegen/sperren/entsperren
- Rollen aendern
- Objektzuweisungen aendern
- Feed erzeugen/widerrufen
- Integrationen aendern
- Vertrags- und Fristaenderungen
- Review-Freigabe/Ablehnung
- manuelle PDF-Exporte

### Loesch-/Archivlogik

- operative Nachweise aus Compliance-Gruenden archivieren
- personenbezogene Stammdaten sperrbar und exportierbar
- echte Loeschung nur nach definierter Retention-Policy

### Session Management

- kurze Access Tokens
- rotierende Refresh Tokens
- serverseitige Token-Revoke-Listen fuer kritische Sperrfaelle

### Export / Sperre personenbezogener Daten

- Personendatenexport per Admin-Workflow
- Sperrung setzt User `blocked`
- historische fachliche Eintraege bleiben referenziert

## 17. MVP-Sprintplan

### Sprint 1: Foundation / Auth / Roles / Objects

Ziel:
Objektakte und Zugriff aufbauen.

Deliverables:

- Auth
- Users/Persons
- Rollen/Permissions
- Objects
- Object Assignments
- Object Modules
- Grundlayout Web/Mobile

Abhaengigkeiten:

- DB-Grundschema

Risiken:

- Rechte zu grob modelliert

### Sprint 2: Tasks / Checklist / Status

Ziel:
Task Engine und State Machine.

Deliverables:

- Task Templates
- Recurring Tasks
- Task Instances
- Checklist Templates
- Start-/Bearbeiten-Flow
- Statushistorie

Abhaengigkeiten:

- Sprint 1

Risiken:

- Statuslogik wird inkonsistent ohne klare Guards

### Sprint 3: Evidence / Completion Lock / Review

Ziel:
Pflichtnachweislogik produktionsreif absichern.

Deliverables:

- Evidence Upload
- Validation Engine
- Submission Flow
- Completion Lock
- Review Queue
- Reject/Follow-up

Abhaengigkeiten:

- Sprint 2

Risiken:

- Versuchung, Validierung ins Frontend zu schieben

### Sprint 4: Protocols / PDF / Data Room

Ziel:
revisionsnahe Dokumentation herstellen.

Deliverables:

- Protocol snapshots
- PDF Worker
- Data Room
- Documents model
- Objektbezogene Archivansicht

Abhaengigkeiten:

- Sprint 3

Risiken:

- PDF-Rendering blockiert API ohne Queue

### Sprint 5: Calendar / Notifications

Ziel:
Termin- und Reminder-Ebene.

Deliverables:

- In-App Kalender
- ICS Feeds
- Notifications
- Eskalationsjobs
- Waste Calendar

Abhaengigkeiten:

- Sprint 2 und 4

Risiken:

- Feed-Sicherheit und Doppeltermine

### Sprint 6: Reporting / Audit / Security

Ziel:
Verwaltungsreife und Compliance.

Deliverables:

- Reports
- Audit Logs
- Security Hardening
- Admin Controls

Abhaengigkeiten:

- Sprints 1-5

Risiken:

- unvollstaendige Audit-Abdeckung

### Sprint 7: Integrations / Offline Polishing

Ziel:
robuste Feldnutzung und Erweiterbarkeit.

Deliverables:

- CSV Import/Export
- Adapter Layer
- Mobile Offline Queue
- Retry/Conflict UX

Abhaengigkeiten:

- Sprints 1-6

Risiken:

- Offline-Sync-Edgecases bei bereits geaenderten Tasks

## 18. Risiken & Entscheidungen

### Pflichtnachweise nur im Frontend validieren

Entscheidung:

- strikt falsch
- Validierung ausschliesslich serverseitig verbindlich

### PDF-Generierung synchron im Request

Entscheidung:

- falsch
- PDF asynchron ueber Queue

### ICS-Links mit statischer URL

Entscheidung:

- falsch
- geheime Token, gehasht gespeichert, widerrufbar

### Offline-Foto-Uploads ohne Queue

Entscheidung:

- falsch
- lokale Upload-Queue mit Retry und visuellem Status

### Externe Dienstleister ueber Rollen allein begrenzen

Entscheidung:

- nicht ausreichend
- Rolle + Objektzuweisung + Aufgaben-Scope + Zeitfenster

### Protokolle ueberschreiben statt versionieren

Entscheidung:

- falsch
- Protokolle versioniert als Snapshots

### Aufgaben am Mitarbeiter statt am Objekt aufhaengen

Entscheidung:

- fachlich falsch
- Task gehoert immer zum Objekt, Bearbeiter ist nur zugewiesener Akteur

### Namenskonventionen

- Tabellen snake_case plural
- IDs UUID
- technische Enums in Englisch
- fachliche UI-Texte in Deutsch
- Tasknummern: `TSK-YYYY-NNNNN`
- Objektnummern: `OBJ-NNNN`
- Protokollnummern: `PRT-YYYY-NNNNN`

### Empfohlene erste Implementierungsentscheidung

Zuerst Backend-Domain-Fundament bauen:

1. Objects + Assignments + Access Guards
2. Task Templates + Task Instances + Statusmachine
3. Evidence Validation + Completion Lock

Erst danach Pruefqueue, PDF und komplexe Reports.
