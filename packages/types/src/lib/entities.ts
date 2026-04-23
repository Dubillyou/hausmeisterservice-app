import type {
  ObjectModuleCode,
  ObjectStatus,
  PersonKind,
  PhotoKind,
  ReviewStatus,
  SubmissionType,
  SystemRoleCode,
  TaskEvidenceType,
  TaskStatus,
  TaskType,
  UserStatus,
} from "./enums";

export interface PersonSummary {
  id: string;
  displayName: string;
  kind: PersonKind;
}

export interface UserSummary {
  id: string;
  email: string;
  status: UserStatus;
  personId?: string | null;
  roles: SystemRoleCode[];
}

export interface ObjectSummary {
  id: string;
  objectNumber: string;
  name: string;
  address: string;
  type: string;
  status: ObjectStatus;
}

export interface TaskSummary {
  id: string;
  taskNumber: string;
  objectId: string;
  title: string;
  status: TaskStatus;
  taskType: TaskType;
  dueAt?: string | null;
}

export interface EvidenceRule {
  type: TaskEvidenceType;
  required?: boolean;
  photoKind?: PhotoKind;
  minCount?: number;
  checklistItemKeys?: string[];
  role?: string;
}

export interface EvidenceSchemaDefinition {
  requiredFields: EvidenceRule[];
  conditionalFields?: Array<{
    when: { checklistItemKey: string; equals: boolean | string | number };
    require: EvidenceRule[];
  }>;
}

export interface TaskSubmissionResult {
  reviewStatus: ReviewStatus;
  validationPassed: boolean;
  missingRequirements: string[];
}

export interface TaskProtocolSnapshot {
  submissionType: SubmissionType;
  validationPassed: boolean;
  missingRequirements: string[];
  generatedAt: string;
}

export interface ObjectModuleActivation {
  moduleType: ObjectModuleCode;
  enabled: boolean;
}
