create extension if not exists "pgcrypto";

create type role_code as enum (
  'superadmin',
  'administration',
  'object_manager',
  'deputy',
  'external_provider'
);

create type person_kind as enum (
  'internal_no_login',
  'employee',
  'external_service',
  'admin_staff'
);

create type user_status as enum (
  'invited',
  'active',
  'blocked',
  'archived'
);

create type object_status as enum (
  'active',
  'inactive',
  'archived'
);

create type module_code as enum (
  'cleaning_plan',
  'maintenance_plan',
  'waste_calendar',
  'contracts_deadlines',
  'defects',
  'tasks',
  'evidence',
  'protocols',
  'documents',
  'archive',
  'history'
);

create type assignment_type as enum (
  'primary_responsible',
  'deputy',
  'administrator',
  'external_provider',
  'viewer'
);

create type task_source_type as enum (
  'cleaning_plan',
  'maintenance_plan',
  'waste_calendar',
  'contracts_deadlines',
  'manual',
  'defect',
  'escalation',
  'import',
  'api'
);

create type task_type as enum (
  'recurring',
  'one_time',
  'automatic',
  'follow_up',
  'external_order',
  'control',
  'seasonal'
);

create type task_status as enum (
  'planned',
  'open',
  'in_progress',
  'evidence_incomplete',
  'submitted_for_review',
  'completed',
  'rejected_rework_required',
  'not_possible_reported',
  'overdue',
  'cancelled'
);

create type evidence_type as enum (
  'photo',
  'checklist',
  'comment',
  'timestamp',
  'signature',
  'voice_note',
  'document',
  'location_confirmation',
  'result_field'
);

create type photo_kind as enum (
  'before',
  'after',
  'defect',
  'proof',
  'additional'
);

create type document_category as enum (
  'contract',
  'protocol',
  'evidence',
  'report',
  'general',
  'manual',
  'deadline_attachment'
);

create table roles (
  id uuid primary key default gen_random_uuid(),
  code role_code not null unique,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

create table persons (
  id uuid primary key default gen_random_uuid(),
  person_number text not null unique,
  kind person_kind not null,
  first_name text not null,
  last_name text not null,
  display_name text not null,
  email text,
  phone text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table users (
  id uuid primary key default gen_random_uuid(),
  person_id uuid references persons(id),
  email text not null unique,
  password_hash text,
  status user_status not null default 'invited',
  two_factor_enabled boolean not null default false,
  last_login_at timestamptz,
  blocked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  role_id uuid not null references roles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, role_id)
);

create table objects (
  id uuid primary key default gen_random_uuid(),
  object_number text not null unique,
  name text not null,
  address_line1 text not null,
  address_line2 text,
  postal_code text not null,
  city text not null,
  country_code text not null default 'DE',
  object_type text not null,
  status object_status not null default 'active',
  primary_person_id uuid references persons(id),
  deputy_person_id uuid references persons(id),
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz
);

create table object_assignments (
  id uuid primary key default gen_random_uuid(),
  object_id uuid not null references objects(id) on delete cascade,
  person_id uuid references persons(id),
  user_id uuid references users(id),
  assignment_type assignment_type not null,
  valid_from timestamptz not null default now(),
  valid_until timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (person_id is not null or user_id is not null)
);

create table object_modules (
  id uuid primary key default gen_random_uuid(),
  object_id uuid not null references objects(id) on delete cascade,
  module_code module_code not null,
  is_enabled boolean not null default true,
  configuration jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (object_id, module_code)
);

create table evidence_schemas (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  version integer not null,
  name text not null,
  task_type task_type not null,
  rules jsonb not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (code, version)
);

create table checklist_templates (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  version integer not null,
  name text not null,
  scope text not null,
  definition jsonb not null,
  created_at timestamptz not null default now(),
  unique (code, version)
);

create table recurring_tasks (
  id uuid primary key default gen_random_uuid(),
  object_id uuid not null references objects(id) on delete cascade,
  source_module module_code not null,
  title text not null,
  description text,
  task_type task_type not null,
  recurrence_rule text not null,
  timezone text not null default 'Europe/Berlin',
  evidence_schema_id uuid references evidence_schemas(id),
  checklist_template_id uuid references checklist_templates(id),
  assigned_person_id uuid references persons(id),
  assigned_user_id uuid references users(id),
  external_provider_person_id uuid references persons(id),
  starts_at timestamptz not null,
  ends_at timestamptz,
  is_active boolean not null default true,
  next_run_at timestamptz,
  escalation_policy jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table task_instances (
  id uuid primary key default gen_random_uuid(),
  task_number text not null unique,
  object_id uuid not null references objects(id) on delete cascade,
  recurring_task_id uuid references recurring_tasks(id),
  source_type task_source_type not null,
  task_type task_type not null,
  title text not null,
  description text,
  status task_status not null default 'planned',
  area_label text,
  planned_for timestamptz,
  due_at timestamptz,
  assigned_person_id uuid references persons(id),
  assigned_user_id uuid references users(id),
  actual_person_id uuid references persons(id),
  evidence_schema_id uuid references evidence_schemas(id),
  checklist_template_id uuid references checklist_templates(id),
  evidence_validation_state jsonb,
  not_possible_reason text,
  submitted_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table task_status_history (
  id uuid primary key default gen_random_uuid(),
  task_instance_id uuid not null references task_instances(id) on delete cascade,
  from_status task_status,
  to_status task_status not null,
  changed_by_user_id uuid references users(id),
  changed_by_person_id uuid references persons(id),
  reason_code text,
  comment text,
  created_at timestamptz not null default now()
);

create table task_checklist_responses (
  id uuid primary key default gen_random_uuid(),
  task_instance_id uuid not null references task_instances(id) on delete cascade,
  checklist_template_id uuid not null references checklist_templates(id),
  response_data jsonb not null,
  completed_by_person_id uuid references persons(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table task_evidence (
  id uuid primary key default gen_random_uuid(),
  task_instance_id uuid not null references task_instances(id) on delete cascade,
  object_id uuid not null references objects(id) on delete cascade,
  evidence_type evidence_type not null,
  photo_kind photo_kind,
  document_id uuid,
  storage_key text,
  file_name text,
  mime_type text,
  file_size_bytes bigint,
  comment_text text,
  value_json jsonb,
  captured_at timestamptz,
  uploaded_by_person_id uuid references persons(id),
  uploaded_by_user_id uuid references users(id),
  created_at timestamptz not null default now()
);

create table task_protocols (
  id uuid primary key default gen_random_uuid(),
  task_instance_id uuid not null unique references task_instances(id) on delete cascade,
  object_id uuid not null references objects(id) on delete cascade,
  protocol_number text not null unique,
  status_snapshot task_status not null,
  protocol_data jsonb not null,
  created_at timestamptz not null default now(),
  created_by_user_id uuid references users(id)
);

create table pdf_exports (
  id uuid primary key default gen_random_uuid(),
  object_id uuid references objects(id) on delete set null,
  task_instance_id uuid references task_instances(id) on delete set null,
  protocol_id uuid references task_protocols(id) on delete set null,
  export_type text not null,
  storage_key text,
  file_name text not null,
  status text not null,
  requested_by_user_id uuid references users(id),
  created_at timestamptz not null default now(),
  finished_at timestamptz
);

create table defects (
  id uuid primary key default gen_random_uuid(),
  object_id uuid not null references objects(id) on delete cascade,
  title text not null,
  description text,
  priority text not null,
  status text not null,
  reported_by_person_id uuid references persons(id),
  assigned_person_id uuid references persons(id),
  linked_task_instance_id uuid references task_instances(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table contracts (
  id uuid primary key default gen_random_uuid(),
  object_id uuid not null references objects(id) on delete cascade,
  title text not null,
  partner_name text,
  starts_on date,
  ends_on date,
  notice_period_days integer,
  auto_renewal boolean not null default false,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table deadlines (
  id uuid primary key default gen_random_uuid(),
  object_id uuid not null references objects(id) on delete cascade,
  contract_id uuid references contracts(id) on delete set null,
  title text not null,
  due_at timestamptz not null,
  reminder_policy jsonb not null default '{}'::jsonb,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table waste_calendar_events (
  id uuid primary key default gen_random_uuid(),
  object_id uuid not null references objects(id) on delete cascade,
  event_type text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  source text not null default 'manual',
  is_confirmed boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table documents (
  id uuid primary key default gen_random_uuid(),
  object_id uuid not null references objects(id) on delete cascade,
  task_instance_id uuid references task_instances(id) on delete set null,
  defect_id uuid references defects(id) on delete set null,
  contract_id uuid references contracts(id) on delete set null,
  category document_category not null,
  title text not null,
  storage_key text not null,
  file_name text not null,
  mime_type text,
  file_size_bytes bigint,
  uploaded_by_user_id uuid references users(id),
  created_at timestamptz not null default now()
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  object_id uuid references objects(id) on delete cascade,
  task_instance_id uuid references task_instances(id) on delete cascade,
  recipient_user_id uuid references users(id) on delete cascade,
  type text not null,
  channel text not null,
  status text not null,
  payload jsonb not null default '{}'::jsonb,
  scheduled_for timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create table calendar_feeds (
  id uuid primary key default gen_random_uuid(),
  object_id uuid references objects(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  category text,
  secret_token text not null unique,
  is_active boolean not null default true,
  last_accessed_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table integrations (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  object_id uuid references objects(id) on delete cascade,
  status text not null,
  configuration jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references users(id),
  actor_person_id uuid references persons(id),
  object_id uuid references objects(id) on delete set null,
  entity_type text not null,
  entity_id uuid,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table system_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by_user_id uuid references users(id)
);

create index idx_object_assignments_object_id on object_assignments(object_id);
create index idx_task_instances_object_id on task_instances(object_id);
create index idx_task_instances_status on task_instances(status);
create index idx_task_instances_due_at on task_instances(due_at);
create index idx_task_evidence_task_instance_id on task_evidence(task_instance_id);
create index idx_documents_object_id on documents(object_id);
create index idx_deadlines_due_at on deadlines(due_at);
create index idx_notifications_recipient_user_id on notifications(recipient_user_id);
create index idx_audit_logs_object_id on audit_logs(object_id);
