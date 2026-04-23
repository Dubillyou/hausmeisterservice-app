export enum SystemRoleCode {
  SUPERADMIN = "superadmin",
  ADMINISTRATION = "administration",
  OBJECT_MANAGER = "object_manager",
  DEPUTY = "deputy",
  EXTERNAL_PROVIDER = "external_provider",
}

export enum PersonKind {
  INTERNAL_NO_LOGIN = "internal_no_login",
  EMPLOYEE = "employee",
  EXTERNAL_SERVICE = "external_service",
  ADMIN_STAFF = "admin_staff",
}

export enum UserStatus {
  INVITED = "invited",
  ACTIVE = "active",
  BLOCKED = "blocked",
  ARCHIVED = "archived",
}

export enum ObjectStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  ARCHIVED = "archived",
}

export enum ObjectModuleCode {
  CLEANING = "CLEANING",
  MAINTENANCE = "MAINTENANCE",
  WASTE = "WASTE",
  CONTRACTS = "CONTRACTS",
  DEFECTS = "DEFECTS",
  DOCUMENTS = "DOCUMENTS",
  ARCHIVE = "ARCHIVE",
}

export enum TaskStatus {
  PLANNED = "planned",
  OPEN = "open",
  IN_PROGRESS = "in_progress",
  EVIDENCE_INCOMPLETE = "evidence_incomplete",
  SUBMITTED_FOR_REVIEW = "submitted_for_review",
  COMPLETED = "completed",
  REJECTED = "rejected",
  OVERDUE = "overdue",
  CANCELLED = "cancelled",
  NOT_POSSIBLE_REPORTED = "not_possible_reported",
}

export enum TaskType {
  RECURRING = "recurring",
  ONE_TIME = "one_time",
  AUTOMATIC = "automatic",
  FOLLOW_UP = "follow_up",
  EXTERNAL_ORDER = "external_order",
  CONTROL = "control",
  SEASONAL = "seasonal",
}

export enum TaskEvidenceType {
  PHOTO = "photo",
  CHECKLIST = "checklist",
  COMMENT = "comment",
  TIMESTAMP = "timestamp",
  SIGNATURE = "signature",
  VOICE_NOTE = "voice_note",
  DOCUMENT = "document",
  LOCATION_CONFIRMATION = "location_confirmation",
  RESULT_FIELD = "result_field",
}

export enum PhotoKind {
  BEFORE = "before",
  AFTER = "after",
  DEFECT = "defect",
  PROOF = "proof",
  ADDITIONAL = "additional",
}

export enum ReviewStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
  NOT_REQUIRED = "not_required",
}

export enum SubmissionType {
  REVIEW_REQUEST = "review_request",
  DIRECT_COMPLETION = "direct_completion",
  NOT_POSSIBLE = "not_possible",
}

export enum NotificationChannel {
  PUSH = "push",
  EMAIL = "email",
  IN_APP = "in_app",
}
