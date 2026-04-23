# Konkrete technische Umsetzungsempfehlung

## 1. Empfohlener Startzuschnitt

### Backend zuerst

Die erste echte Implementierung sollte im Backend starten, weil hier die kritischen Invarianten liegen:

- Objektzentrierung
- Rollen- und Zugriffspruefung
- Aufgaben-State-Machine
- Pflichtnachweisvalidierung
- Protokoll-Snapshot

Wenn diese Regeln nur im Frontend entstehen, baut man spaeter zwangslaeufig um.

## 2. Empfohlenes Monorepo-Layout

```text
backend/
  src/
    modules/
      auth/
      identity/
      objects/
      assignments/
      recurring-tasks/
      tasks/
      evidence/
      protocols/
      documents/
      calendar/
      notifications/
      reports/
      audit/
    common/
    jobs/
web/
  app/
  features/
mobile/
  app/
  features/
packages/
  domain/
  ui/
  config/
db/
  schema.sql
  migrations/
```

## 3. Erste 6 Build-Schritte

1. Auth, Personen, Benutzer, Rollen, Objekte, Zuweisungen
2. Objektmodule und Objektuebersicht
3. recurring_tasks + task_instances + Statushistorie
4. evidence_schemas + checklist_templates + Evidence Validation Service
5. Review-Flow, Protokollerzeugung, PDF-Job
6. Dokumentenablage, Datenraum, Reports, Kalenderfeeds

## 4. State Flow fuer Ticketbearbeitung

### Bearbeitungslogik

```mermaid
stateDiagram-v2
    [*] --> planned
    planned --> open
    open --> in_progress
    in_progress --> evidence_incomplete
    evidence_incomplete --> in_progress
    in_progress --> submitted_for_review
    submitted_for_review --> completed
    submitted_for_review --> rejected_rework_required
    rejected_rework_required --> in_progress
    in_progress --> not_possible_reported
    open --> overdue
    in_progress --> overdue
    open --> cancelled
```

### Wichtige Guards

- `submitted_for_review` nur mit Mindestnachweisen
- `completed` nur mit vollstaendig validiertem Nachweisschema
- `not_possible_reported` nur mit Grund + Kommentar
- `rejected_rework_required` nur durch Verwaltung / Superadmin

## 5. Rollenmatrix

| Aktion | Superadmin | Verwaltung | Objektverantwortlicher | Vertreter | Externer |
|---|---|---|---|---|---|
| Objekte anlegen | ja | ja | nein | nein | nein |
| Objektmodule aendern | ja | ja | nein | nein | nein |
| Aufgaben bearbeiten | ja | ja | ja | ja | eingeschraenkt |
| Ticket einreichen | ja | ja | ja | ja | ja |
| Ticket abschliessen | ja | nach Freigabemodell | ja | ja | optional |
| Ticket pruefen/ablehnen | ja | ja | nein | nein | nein |
| PDF-Reports erzeugen | ja | ja | eingeschraenkt | nein | nein |
| Audit-Logs sehen | ja | optional | nein | nein | nein |
| Feed widerrufen | ja | ja | nein | nein | nein |

Annahme A5:
Ob `completed` direkt durch Objektverantwortliche erlaubt ist oder immer eine Verwaltungspruefung braucht, sollte tenantweit konfigurierbar sein. Fuer das MVP empfehle ich:

- operative Aufgaben: direkte Fertigstellung bei gueltigem Pflichtnachweis
- sensible Aufgaben: `submitted_for_review` mit Pflichtpruefung

## 6. Beispiel fuer Nachweisschemata

### Muelltonnen rausstellen

```json
{
  "code": "waste_outbound_basic",
  "version": 1,
  "rules": {
    "requiredFields": [
      { "type": "photo", "photoKind": "proof", "min": 1 },
      { "type": "timestamp", "field": "actualFinishedAt", "required": true }
    ]
  }
}
```

### Treppenhauskontrolle

```json
{
  "code": "staircase_control",
  "version": 1,
  "rules": {
    "requiredFields": [
      { "type": "checklist", "required": true },
      { "type": "photo", "photoKind": "proof", "min": 2 }
    ],
    "conditionalFields": [
      {
        "when": {
          "checklistField": "issuesFound",
          "equals": true
        },
        "require": [
          { "type": "comment", "required": true }
        ]
      }
    ]
  }
}
```

## 7. PDF-Strategie

Serverseitig HTML rendern und in PDF umwandeln. Das ist fuer das MVP robuster als direkte Low-Level-PDF-Layouts.

Empfohlen:

- Daten-Snapshot aus `task_protocols`
- HTML-Template je Protokolltyp
- Render-Worker erzeugt PDF in Object Storage
- `pdf_exports` speichert Jobstatus und Ablageort

## 8. Offline-Strategie

Nur folgende Daten werden offline faehig:

- sichtbare Objektliste
- zugewiesene Aufgaben
- Checklisten-Templates
- lokale Draft-Nachweise
- Upload-Queue fuer Fotos und Dokumente

Nicht offline-final:

- serverseitiger Abschluss
- PDF-Erzeugung
- ICS-Feed-Verwaltung

## 9. Migrationsstrategie

Empfohlenes Muster:

- `db/migrations/0001_identity_and_objects.sql`
- `db/migrations/0002_tasks_and_status.sql`
- `db/migrations/0003_evidence_and_protocols.sql`
- `db/migrations/0004_modules_contracts_waste.sql`
- `db/migrations/0005_archive_notifications_calendar.sql`

## 10. Risiken im ersten Sprint

### Risiko: Rollen + Objektzuweisungen werden zu simpel implementiert

Gegenmassnahme:
- jede fachliche Query bekommt Access Filter
- keine globale `GET /tasks` ohne Objektfilterlogik

### Risiko: PDF wird direkt aus Task-Live-Daten gebaut

Gegenmassnahme:
- immer zuerst Protokoll-Snapshot speichern
- PDF ausschliesslich aus Snapshot erzeugen

### Risiko: Muellkalender wird als Sonderfall hart codiert

Gegenmassnahme:
- Muelltermine sind eigene Ereignisse, aber erzeugen regulaere Task Instances
