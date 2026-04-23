# Systemarchitektur

## 1. Zielarchitektur

Das MVP wird als objektzentriertes API-first-System aufgebaut. Nicht Benutzer oder Mitarbeiter, sondern das Objekt ist das Primaeraggregat des Fachmodells. Jede fachliche Aktion muss auf ein Objekt, ein Objektmodul oder eine objektbezogene Aufgabe referenzieren.

### Architektur-Stack

- Mobile App: React Native mit Expo
- Web-Dashboard: Next.js App Router
- Backend/API: NestJS
- Datenbank: PostgreSQL
- Dateispeicher: S3-kompatibler Object Storage
- Auth: JWT mit Refresh Tokens, Magic Links, optional TOTP-2FA
- Queue/Scheduler: BullMQ + Redis
- PDF-Generierung: serverseitig via Headless HTML-to-PDF
- Push: Firebase Cloud Messaging / APNs ueber Notification Gateway
- Kalenderfeeds: signierte ICS-Feed-Endpunkte

## 2. Systemkontext

```mermaid
flowchart LR
    Mobile["Mobile App"] --> API["NestJS API"]
    Web["Next.js Dashboard"] --> API
    API --> DB["PostgreSQL"]
    API --> Storage["Object Storage"]
    API --> Queue["Redis / BullMQ"]
    Queue --> API
    API --> PDF["PDF Renderer"]
    API --> Push["Push Gateway"]
    API --> Mail["E-Mail Provider"]
    API --> ICS["ICS Feed Endpoints"]
```

## 3. Kernmodule

### 3.1 Auth & Identity

- Benutzer mit Login
- Personen ohne Login
- Magic Link
- 2FA fuer Admin-Rollen
- temporaere externe Zugaenge
- Vertreterzeitraeume

### 3.2 Objektakte

Das Objekt ist Root Aggregate fuer:

- Stammdaten
- Rollen-/Zugriffszuweisungen
- Objektmodule
- Reinigungs- und Wartungsplaene
- Muelltermine
- Vertraege und Fristen
- offene Maengel
- Aufgabeninstanzen
- Nachweise
- Protokolle
- Dokumente
- Audit-relevante Historie

### 3.3 Aufgabenengine

- wiederkehrende Aufgaben
- einmalige Tickets
- automatisch erzeugte Aufgaben
- Folgeaufgaben
- Eskalationsaufgaben
- Kontrollaufgaben

### 3.4 Nachweis- und Protokollsystem

Jede Aufgabenart bekommt ein versioniertes Nachweisschema. Ein Abschluss ist nur moeglich, wenn die Validierung gegen dieses Schema erfolgreich ist.

### 3.5 Datenraum / Archiv

Strukturierte, objektbezogene Ablage mit Filterung, Export und PDF-Protokollen.

### 3.6 Kalender / Benachrichtigungen / Integrationen

- In-App Kalender
- ICS-Feeds je Benutzer, Objekt und Kategorie
- Push, E-Mail, In-App
- Import/Export
- spaeter Outlook/M365, Drive, SharePoint, CSV/Excel

## 4. Bounded Contexts

### 4.1 Identity & Access

- users
- persons
- roles
- sessions
- magic_links
- delegated_access

### 4.2 Object Operations

- objects
- object_assignments
- object_modules
- contacts
- notes

### 4.3 Task Orchestration

- recurring_tasks
- task_instances
- task_status_history
- task_rejections
- task_followups

### 4.4 Evidence & Protocols

- evidence_schemas
- checklist_templates
- task_checklist_responses
- task_evidence
- task_protocols
- pdf_exports

### 4.5 Compliance & Archive

- documents
- contracts
- deadlines
- audit_logs
- archive_entries

### 4.6 Calendar & Notifications

- waste_calendar_events
- calendar_feeds
- notifications
- notification_deliveries

## 5. Wichtige Architekturprinzipien

### 5.1 Objektzentrierung als Invariante

- Kein Task darf ohne `object_id` existieren.
- Kein Nachweis darf ohne Bezug zu `task_instance_id` und `object_id` gespeichert werden.
- Historie bleibt am Objekt, auch wenn Personen wechseln.

### 5.2 Abschlusssperre als Domain Rule

Statuswechsel nach `abgeschlossen` ist nur erlaubt, wenn:

- alle Pflichtfelder des Nachweisschemas erfuellt sind
- Mindestanzahl von Fotos vorhanden ist
- Pflichtchecklisten beantwortet sind
- Pflichtkommentar vorliegt, falls durch Regeln erzwungen
- nicht-moeglich-Gruende sauber dokumentiert sind

Diese Pruefung liegt serverseitig in der Domain-Logik, nie nur im Client.

### 5.3 Revisionsnahe Verarbeitung

- append-only Statushistorie
- Audit-Eintraege bei Rollen-, Rechte-, Fristen- und Statusaenderungen
- PDFs als unveraenderliche Exportartefakte mit Erzeugungszeitpunkt

## 6. Laufzeitfluesse

### 6.1 Wiederkehrende Aufgabe

```mermaid
sequenceDiagram
    participant Scheduler
    participant TaskEngine
    participant DB
    participant Notify

    Scheduler->>TaskEngine: Trigger naechster Lauf
    TaskEngine->>DB: recurring_task lesen
    TaskEngine->>DB: task_instance erzeugen
    TaskEngine->>DB: Status = offen / geplant
    TaskEngine->>Notify: Zustaendige benachrichtigen
```

### 6.2 Ticketabschluss

```mermaid
sequenceDiagram
    participant App
    participant API
    participant Evidence
    participant DB
    participant PDF

    App->>API: Abschluss anfragen
    API->>Evidence: Nachweisschema validieren
    Evidence-->>API: ok / Fehlerliste
    alt valid
        API->>DB: Statushistorie schreiben
        API->>DB: task_protocol speichern
        API->>PDF: PDF-Job enqueue
    else invalid
        API-->>App: 422 Abschluss blockiert
    end
```

## 7. Deployment-Skizze

- `web`: Next.js hinter CDN / Reverse Proxy
- `api`: NestJS Container
- `worker`: BullMQ Worker fuer Erinnerungen, PDF und Eskalationen
- `postgres`: primäre relationale Datenbank
- `redis`: Queue und verteilte Scheduler-Locks
- `object-storage`: Fotos, PDFs, Dokumente

## 8. Kritische Risiken und Loesungen

### Risiko: Aus Versehen mitarbeiterzentriertes Modell

Loesung:
- `object_id` als Pflichtbezug in Aufgaben, Defekten, Dokumenten, Vertraegen, Protokollen
- Objektakte als Primaernavigation in Web und Mobile

### Risiko: Abschlusssperre nur im UI

Loesung:
- serverseitige State Machine mit Domain Validation
- DB-seitige Konsistenz ueber Statushistorie und Pflichtschema-Versionierung

### Risiko: Rechte-Leaks durch Vertreter / Externe

Loesung:
- zeitlich begrenzte Objekt- und Aufgabenfreigaben
- effective access resolution pro Request
- Feed-Tokens separat und widerrufbar

### Risiko: Offline + Foto-Uploads fuehren zu inkonsistenten Abschluessen

Loesung:
- lokaler Draft-Status in Mobile
- finaler Abschluss immer erst nach erfolgreicher Servervalidierung
- Nachweise werden als syncbare Artefakte modelliert

## 9. Technische Umsetzungsempfehlung

- Monorepo mit gemeinsamem Domain-Paket
- DTOs und OpenAPI aus NestJS ableiten
- Zod/Valibot fuer Formvalidierung im Frontend
- Row-Level-Access nicht allein ueber DB-RLS, sondern zusaetzlich in Services
- PDF per serverseitigem HTML Template, damit gleiche Inhalte auch im Web nutzbar bleiben
