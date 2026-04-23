# API-Struktur

## 1. API-Prinzipien

- REST API
- JSON fuer operative Endpunkte
- Multipart fuer Datei-Uploads
- serverseitige Autorisierung auf Objekt- und Aufgabenebene
- versionierbar unter `/api/v1`

## 2. Modulgruppen

### Auth

- `POST /api/v1/auth/login`
- `POST /api/v1/auth/magic-link/request`
- `POST /api/v1/auth/magic-link/consume`
- `POST /api/v1/auth/password/reset/request`
- `POST /api/v1/auth/password/reset/confirm`
- `POST /api/v1/auth/2fa/enable`
- `POST /api/v1/auth/2fa/verify`
- `POST /api/v1/auth/logout`

### Personen / Benutzer

- `GET /api/v1/persons`
- `POST /api/v1/persons`
- `PATCH /api/v1/persons/:id`
- `POST /api/v1/persons/:id/convert-to-user`
- `GET /api/v1/users`
- `POST /api/v1/users`
- `PATCH /api/v1/users/:id`
- `POST /api/v1/users/:id/block`

### Objekte

- `GET /api/v1/objects`
- `POST /api/v1/objects`
- `GET /api/v1/objects/:id`
- `PATCH /api/v1/objects/:id`
- `POST /api/v1/objects/:id/archive`
- `GET /api/v1/objects/:id/overview`
- `GET /api/v1/objects/:id/history`

### Objektzuweisungen

- `GET /api/v1/objects/:id/assignments`
- `POST /api/v1/objects/:id/assignments`
- `PATCH /api/v1/object-assignments/:id`
- `POST /api/v1/object-assignments/:id/revoke`

### Objektmodule

- `GET /api/v1/objects/:id/modules`
- `PUT /api/v1/objects/:id/modules`

### Wiederkehrende Aufgaben / Plaene

- `GET /api/v1/objects/:id/recurring-tasks`
- `POST /api/v1/objects/:id/recurring-tasks`
- `PATCH /api/v1/recurring-tasks/:id`
- `POST /api/v1/recurring-tasks/:id/pause`
- `POST /api/v1/recurring-tasks/:id/resume`

### Aufgaben / Tickets

- `GET /api/v1/tasks`
- `POST /api/v1/tasks`
- `GET /api/v1/tasks/:id`
- `PATCH /api/v1/tasks/:id`
- `POST /api/v1/tasks/:id/start`
- `POST /api/v1/tasks/:id/submit`
- `POST /api/v1/tasks/:id/complete`
- `POST /api/v1/tasks/:id/reject`
- `POST /api/v1/tasks/:id/cancel`
- `POST /api/v1/tasks/:id/not-possible`
- `POST /api/v1/tasks/:id/create-follow-up`

### Checklisten / Nachweise

- `GET /api/v1/checklist-templates`
- `POST /api/v1/checklist-templates`
- `GET /api/v1/evidence-schemas`
- `POST /api/v1/evidence-schemas`
- `GET /api/v1/tasks/:id/evidence`
- `POST /api/v1/tasks/:id/evidence/photos`
- `POST /api/v1/tasks/:id/evidence/comments`
- `POST /api/v1/tasks/:id/evidence/checklist-responses`
- `POST /api/v1/tasks/:id/evidence/documents`
- `POST /api/v1/tasks/:id/evidence/validate`

### Defekte / Maengel

- `GET /api/v1/objects/:id/defects`
- `POST /api/v1/objects/:id/defects`
- `GET /api/v1/defects/:id`
- `PATCH /api/v1/defects/:id`
- `POST /api/v1/defects/:id/create-task`

### Vertraege / Fristen

- `GET /api/v1/objects/:id/contracts`
- `POST /api/v1/objects/:id/contracts`
- `PATCH /api/v1/contracts/:id`
- `GET /api/v1/objects/:id/deadlines`
- `POST /api/v1/objects/:id/deadlines`

### Muellkalender

- `GET /api/v1/objects/:id/waste-calendar`
- `POST /api/v1/objects/:id/waste-calendar/import`
- `POST /api/v1/objects/:id/waste-calendar/events`
- `PATCH /api/v1/waste-calendar-events/:id`

### Dokumente / Datenraum

- `GET /api/v1/objects/:id/documents`
- `POST /api/v1/objects/:id/documents`
- `GET /api/v1/documents/:id`
- `GET /api/v1/archive`

### Protokolle / PDF

- `GET /api/v1/tasks/:id/protocol`
- `POST /api/v1/tasks/:id/protocol/regenerate`
- `POST /api/v1/pdf-exports`
- `GET /api/v1/pdf-exports/:id`

### Kalender / Benachrichtigungen

- `GET /api/v1/calendar/feeds`
- `POST /api/v1/calendar/feeds`
- `POST /api/v1/calendar/feeds/:id/revoke`
- `GET /calendar/feed/:token.ics`
- `GET /api/v1/notifications`
- `PATCH /api/v1/notifications/:id/read`

### Audit / Reports / Settings

- `GET /api/v1/audit-logs`
- `GET /api/v1/reports/object-status`
- `GET /api/v1/reports/overdue`
- `GET /api/v1/reports/evidence-compliance`
- `GET /api/v1/system-settings`
- `PATCH /api/v1/system-settings`

## 3. Wichtige Request-/Response-Regeln

### Aufgabe abschliessen

`POST /api/v1/tasks/:id/complete`

Request:

```json
{
  "submittedByPersonId": "prs_123",
  "actualStartedAt": "2026-04-23T08:00:00Z",
  "actualFinishedAt": "2026-04-23T08:20:00Z",
  "comment": "Muelltonnen bereitgestellt und zurueckgesetzt."
}
```

Serverlogik:

1. Berechtigung auf Objekt und Aufgabe pruefen
2. Evidence-Schema der Aufgabe laden
3. Task-Evidence aggregieren
4. Pflichtnachweise validieren
5. bei Fehlern `422` mit maschinenlesbarer Fehlerliste
6. bei Erfolg Statushistorie, Protokoll-Snapshot und PDF-Job anlegen

Fehlerbeispiel:

```json
{
  "code": "EVIDENCE_VALIDATION_FAILED",
  "message": "Abschluss blockiert",
  "missing": [
    {
      "type": "photo",
      "role": "proof",
      "minRequired": 1,
      "actual": 0
    }
  ]
}
```

## 4. Zugriffsschutz

- Objektlisten immer auf sichtbare Objekte beschraenken
- Detailendpunkte pruefen zusaetzlich Objektzuweisung
- Externe duerfen nur freigegebene Aufgaben lesen
- Feed-Endpunkte nutzen keinen Session-Login, sondern widerrufbare Geheimtokens
