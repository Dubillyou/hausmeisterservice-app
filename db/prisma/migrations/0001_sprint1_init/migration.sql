-- Sprint 1 baseline migration
-- Generated manually as project bootstrap baseline.
-- Full source of truth remains db/prisma/schema.prisma.

create type "UserStatus" as enum ('invited', 'active', 'blocked', 'archived');
create type "PersonKind" as enum ('internal_no_login', 'employee', 'external_service', 'admin_staff');
create type "RoleCode" as enum ('superadmin', 'administration', 'object_manager', 'deputy', 'external_provider');
create type "ObjectStatus" as enum ('active', 'inactive', 'archived');
create type "AssignmentType" as enum ('PRIMARY', 'DEPUTY', 'OTHER');
create type "ObjectModuleCode" as enum ('CLEANING', 'MAINTENANCE', 'WASTE', 'CONTRACTS', 'DEFECTS', 'DOCUMENTS', 'ARCHIVE');

create table "Person" (
  "id" text primary key,
  "personNumber" text not null unique,
  "kind" "PersonKind" not null,
  "firstName" text not null,
  "lastName" text not null,
  "displayName" text not null,
  "email" text,
  "phone" text,
  "notes" text,
  "isActive" boolean not null default true,
  "archivedAt" timestamptz,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table "User" (
  "id" text primary key,
  "personId" text unique references "Person"("id"),
  "email" text not null unique,
  "passwordHash" text,
  "status" "UserStatus" not null default 'invited',
  "twoFactorEnabled" boolean not null default false,
  "refreshTokenHash" text,
  "lastLoginAt" timestamptz,
  "blockedAt" timestamptz,
  "archivedAt" timestamptz,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table "Role" (
  "id" text primary key,
  "code" "RoleCode" not null unique,
  "name" text not null,
  "description" text,
  "createdAt" timestamptz not null default now()
);

create table "Permission" (
  "id" text primary key,
  "code" text not null unique,
  "resource" text not null,
  "action" text not null,
  "description" text,
  "createdAt" timestamptz not null default now()
);

create table "UserRole" (
  "id" text primary key,
  "userId" text not null references "User"("id") on delete cascade,
  "roleId" text not null references "Role"("id") on delete cascade,
  "createdAt" timestamptz not null default now(),
  unique("userId", "roleId")
);

create table "RolePermission" (
  "id" text primary key,
  "roleId" text not null references "Role"("id") on delete cascade,
  "permissionId" text not null references "Permission"("id") on delete cascade,
  unique("roleId", "permissionId")
);

create table "Object" (
  "id" text primary key,
  "objectNumber" text not null unique,
  "name" text not null,
  "address" text not null,
  "type" text not null,
  "status" "ObjectStatus" not null default 'active',
  "primaryPersonId" text references "Person"("id"),
  "deputyPersonId" text references "Person"("id"),
  "notes" text,
  "archivedAt" timestamptz,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table "ObjectAssignment" (
  "id" text primary key,
  "objectId" text not null references "Object"("id") on delete cascade,
  "personId" text references "Person"("id"),
  "userId" text references "User"("id"),
  "roleType" "AssignmentType" not null,
  "activeFrom" timestamptz not null default now(),
  "activeUntil" timestamptz,
  "isActive" boolean not null default true,
  "createdAt" timestamptz not null default now()
);

create table "ObjectModule" (
  "id" text primary key,
  "objectId" text not null references "Object"("id") on delete cascade,
  "moduleType" "ObjectModuleCode" not null,
  "enabled" boolean not null default true,
  "configJson" jsonb not null default '{}'::jsonb,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  unique("objectId", "moduleType")
);

create table "AuditLog" (
  "id" text primary key,
  "actorUserId" text references "User"("id"),
  "actorPersonId" text references "Person"("id"),
  "objectId" text references "Object"("id"),
  "entityType" text not null,
  "entityId" text,
  "action" text not null,
  "beforeJson" jsonb,
  "afterJson" jsonb,
  "createdAt" timestamptz not null default now()
);

create index "ObjectAssignment_objectId_isActive_idx" on "ObjectAssignment" ("objectId", "isActive");
create index "ObjectModule_objectId_idx" on "ObjectModule" ("objectId");
create index "AuditLog_objectId_createdAt_idx" on "AuditLog" ("objectId", "createdAt");
