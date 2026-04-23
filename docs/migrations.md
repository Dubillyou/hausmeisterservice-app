# Migrationsstruktur

## Ziel

Die Migrationsstruktur trennt den Aufbau der Identitaet, Objektakte, Aufgabenengine und Nachweislogik, damit Datenbankaenderungen nachvollziehbar und rollbackbar bleiben.

## Empfohlene Reihenfolge

### 0001_identity_and_objects.sql

- roles
- persons
- users
- user_roles
- objects
- object_assignments
- object_modules

### 0002_tasks_and_status.sql

- recurring_tasks
- task_instances
- task_status_history

### 0003_evidence_and_protocols.sql

- evidence_schemas
- checklist_templates
- task_checklist_responses
- task_evidence
- task_protocols
- pdf_exports

### 0004_modules_contracts_waste.sql

- defects
- contracts
- deadlines
- waste_calendar_events
- documents

### 0005_archive_notifications_calendar.sql

- notifications
- calendar_feeds
- integrations
- audit_logs
- system_settings

## Seed-Daten im MVP

Empfohlen:

- Basisrollen
- 2 bis 3 Evidence-Schemas
- 3 bis 5 Checklist-Templates
- Systemsettings fuer Abschlussmodell und Benachrichtigungen
