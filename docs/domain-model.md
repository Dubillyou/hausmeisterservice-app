# Datenmodell und Fachmodell

## 1. Zentrale Annahmen

- Annahme A1: Eine `person` kann ohne Login existieren.
- Annahme A2: Ein `user` ist der technische Zugang, optional verknuepft mit genau einer `person`.
- Annahme A3: Objektmodule sind pro Objekt aktivierbar.
- Annahme A4: Aufgabenarten referenzieren versionierte Nachweisschemata.

## 2. Hauptaggregate

### Objekt

Pflichtfelder:

- id
- name
- code
- address_line1
- postal_code
- city
- object_type
- status
- primary_person_id
- deputy_person_id

Beziehungen:

- hat viele Objektzuweisungen
- hat viele Objektmodule
- hat viele wiederkehrende Aufgaben
- hat viele Aufgabeninstanzen
- hat viele Defekte
- hat viele Dokumente
- hat viele Protokolle

### Person

Fachliche Person, auch ohne Login nutzbar.

Typen:

- internal_no_login
- employee
- external_service
- admin_staff

### User

Technischer Zugang mit Auth-Daten.

Status:

- invited
- active
- blocked
- archived

### Wiederkehrende Aufgabe

Objektbezogene Blaupause fuer automatisch erzeugte Aufgaben.

Wichtige Felder:

- source_module
- recurrence_rule
- evidence_schema_id
- checklist_template_id
- escalation_policy_id
- assignee_person_id
- assignee_user_id
- provider_person_id

### Aufgabeninstanz

Konkretes Ticket / konkrete Aufgabe aus Plan, Import oder manueller Anlage.

Wichtige Felder:

- task_number
- object_id
- recurring_task_id
- source_type
- task_type
- status
- planned_for
- due_at
- assigned_person_id
- actual_person_id
- evidence_validation_state
- submitted_at
- completed_at

### Nachweisschema

Versionierte Pflichtlogik pro Aufgabenart.

Beispiele:

- `trash_basic_v1`: 1 Foto + Uhrzeit
- `staircase_control_v1`: Checkliste + 2 Fotos + Kommentar bei Auffaelligkeit
- `maintenance_inspection_v1`: Protokoll-PDF + Foto + Ergebnisfeld

### Nachweis

Typen:

- photo
- checklist
- comment
- timestamp
- signature
- voice_note
- document
- location_confirmation
- result_field

### Protokoll

Unveraenderliche Zusammenfassung des Einreichungs- oder Abschlussstands mit Snapshot-Daten.

## 3. Statusmodell Task Instance

```text
geplant
 -> offen
 -> in_bearbeitung
 -> nachweis_unvollstaendig
 -> zur_pruefung_eingereicht
 -> abgeschlossen

Alternativpfade:
in_bearbeitung -> nicht_moeglich_gemeldet
zur_pruefung_eingereicht -> abgelehnt_nacharbeit
offen|in_bearbeitung -> ueberfaellig
offen|in_bearbeitung -> storniert
```

Regeln:

- `abgeschlossen` nur nach erfolgreicher Nachweisvalidierung
- `zur_pruefung_eingereicht` nur wenn Mindestnachweise fuer Einreichung erfuellt sind
- `abgelehnt_nacharbeit` erzeugt optional Folgeaufgabe
- `nicht_moeglich_gemeldet` erzwingt Grund + Kommentar

## 4. Rollen- und Rechtekonzept

### Superadmin

- alle Objekte
- Benutzerverwaltung
- Systemsettings
- Integrationen
- Audit-Logs

### Verwaltung / Disposition

- freigegebene Objekte
- Objektpflege
- Plaene und Fristen
- Pruefung eingereichter Tickets
- Datenraum

### Objektverantwortlicher

- nur zugewiesene Objekte
- Aufgaben bearbeiten
- Nachweise hochladen
- Tickets einreichen

### Vertreter

- gleiche Rechte wie Objektverantwortlicher, aber nur innerhalb gueltigem Zeitraum

### Externer Dienstleister

- nur explizit freigegebene Aufgaben
- eingeschraenkte Upload- und Rueckmeldefunktionen

### Person ohne Login

- kein direkter Systemzugang
- intern zuweisbar
- Historie- und Planungsreferenz

## 5. Zugriffsauswertung

Die effektiven Berechtigungen ergeben sich aus:

- Rolle
- Objektzuweisung
- gueltigem Zeitraum
- Modulfreigabe
- optional Aufgabenfreigabe fuer Externe

## 6. Sonderfallbehandlung

### Person ohne Login -> spaeter Benutzer

- `person` bleibt identisch
- neuer `user` wird verknuepft
- Historie bleibt erhalten

### Personalwechsel

- offene Aufgaben neu zuweisbar
- Objektakte unveraendert
- Feed-Tokens des alten Zugangs widerrufen

### Objektarchivierung

- keine neuen Aufgabeninstanzen
- bestehende Historie bleibt lesbar
- Dokumente und PDFs bleiben im Archiv
