# MVP-Phasenplan

## Priorisierung

Zuerst werden die Invarianten gebaut, nicht die netten Zusatzfunktionen:

1. Objektakte und Zugriff
2. Aufgabenengine und Abschlusssperre
3. Nachweise, Protokolle, Archiv
4. Kalender und Benachrichtigungen
5. Auswertungen und Integrationen

## Phase 1: Identity + Objektakte

- users, persons, roles
- klassische Logins, Magic Link, Sperrlogik
- Objekte anlegen, archivieren, zuweisen
- Personen ohne Login unterstuetzen
- Objektmodule aktivieren

Abnahme:

- Objekt kann sauber angelegt werden
- Person ohne Login kann einem Objekt zugewiesen werden
- Benutzer kann spaeter mit gleicher Person verknuepft werden

## Phase 2: Aufgabenengine + Pflichtnachweis

- recurring_tasks
- task_instances
- checklist_templates
- evidence_schemas
- Statusmaschine
- serverseitige Abschlusssperre

Abnahme:

- Aufgabe kann automatisch erzeugt werden
- Abschluss wird bei fehlenden Nachweisen blockiert
- nicht-moeglich-Flow funktioniert

## Phase 3: Objektmodule

- Reinigungsplaene
- Wartungsplaene
- Muellkalender
- Vertraege / Fristen
- Maengel / Stoerungen

Abnahme:

- Aufgaben werden aus Modulen erzeugt
- Muelltermine erinnern und erzeugen Aufgaben
- Vertraege und Deadlines sind sichtbar und berichtbar

## Phase 4: Protokoll + PDF + Datenraum

- task_protocols
- pdf_exports
- Dokumentenablage
- objektbezogene Archivansichten

Abnahme:

- eingereichtes oder abgeschlossenes Ticket erzeugt Protokoll
- PDF-Export laeuft serverseitig
- Datenraum pro Objekt nutzbar

## Phase 5: Kalender + Benachrichtigungen

- In-App Kalender
- ICS-Feeds
- Push / E-Mail / In-App
- Eskalationsjobs

Abnahme:

- Benutzer und Objekte besitzen sichere ICS-Feeds
- Aufgaben erscheinen im Kalender
- Eskalationen werden ausgeloest

## Phase 6: Auswertungen + Audit + Offline

- Reports
- Audit-Logs
- Offline Drafts und Sync
- Rechte-Feinschliff

## Phase 7: Integrationen

- CSV/Excel Import
- Drive/SharePoint
- Outlook/M365
- erweiterte API / Webhooks

## Kritische Build-Reihenfolge

- Zuerst Domain-Model und serverseitige State Machine
- Danach UI
- Danach PDF/Archiv
- Danach Integrationen
