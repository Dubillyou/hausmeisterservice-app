"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationChannel = exports.ReviewStatus = exports.PhotoKind = exports.TaskEvidenceType = exports.TaskType = exports.TaskStatus = exports.ObjectModuleCode = exports.ObjectStatus = exports.UserStatus = exports.PersonKind = exports.SystemRoleCode = void 0;
var SystemRoleCode;
(function (SystemRoleCode) {
    SystemRoleCode["SUPERADMIN"] = "superadmin";
    SystemRoleCode["ADMINISTRATION"] = "administration";
    SystemRoleCode["OBJECT_MANAGER"] = "object_manager";
    SystemRoleCode["DEPUTY"] = "deputy";
    SystemRoleCode["EXTERNAL_PROVIDER"] = "external_provider";
})(SystemRoleCode || (exports.SystemRoleCode = SystemRoleCode = {}));
var PersonKind;
(function (PersonKind) {
    PersonKind["INTERNAL_NO_LOGIN"] = "internal_no_login";
    PersonKind["EMPLOYEE"] = "employee";
    PersonKind["EXTERNAL_SERVICE"] = "external_service";
    PersonKind["ADMIN_STAFF"] = "admin_staff";
})(PersonKind || (exports.PersonKind = PersonKind = {}));
var UserStatus;
(function (UserStatus) {
    UserStatus["INVITED"] = "invited";
    UserStatus["ACTIVE"] = "active";
    UserStatus["BLOCKED"] = "blocked";
    UserStatus["ARCHIVED"] = "archived";
})(UserStatus || (exports.UserStatus = UserStatus = {}));
var ObjectStatus;
(function (ObjectStatus) {
    ObjectStatus["ACTIVE"] = "active";
    ObjectStatus["INACTIVE"] = "inactive";
    ObjectStatus["ARCHIVED"] = "archived";
})(ObjectStatus || (exports.ObjectStatus = ObjectStatus = {}));
var ObjectModuleCode;
(function (ObjectModuleCode) {
    ObjectModuleCode["CLEANING"] = "CLEANING";
    ObjectModuleCode["MAINTENANCE"] = "MAINTENANCE";
    ObjectModuleCode["WASTE"] = "WASTE";
    ObjectModuleCode["CONTRACTS"] = "CONTRACTS";
    ObjectModuleCode["DEFECTS"] = "DEFECTS";
    ObjectModuleCode["DOCUMENTS"] = "DOCUMENTS";
    ObjectModuleCode["ARCHIVE"] = "ARCHIVE";
})(ObjectModuleCode || (exports.ObjectModuleCode = ObjectModuleCode = {}));
var TaskStatus;
(function (TaskStatus) {
    TaskStatus["PLANNED"] = "planned";
    TaskStatus["OPEN"] = "open";
    TaskStatus["IN_PROGRESS"] = "in_progress";
    TaskStatus["EVIDENCE_INCOMPLETE"] = "evidence_incomplete";
    TaskStatus["SUBMITTED_FOR_REVIEW"] = "submitted_for_review";
    TaskStatus["COMPLETED"] = "completed";
    TaskStatus["REJECTED"] = "rejected";
    TaskStatus["OVERDUE"] = "overdue";
    TaskStatus["CANCELLED"] = "cancelled";
    TaskStatus["NOT_POSSIBLE_REPORTED"] = "not_possible_reported";
})(TaskStatus || (exports.TaskStatus = TaskStatus = {}));
var TaskType;
(function (TaskType) {
    TaskType["RECURRING"] = "recurring";
    TaskType["ONE_TIME"] = "one_time";
    TaskType["AUTOMATIC"] = "automatic";
    TaskType["FOLLOW_UP"] = "follow_up";
    TaskType["EXTERNAL_ORDER"] = "external_order";
    TaskType["CONTROL"] = "control";
    TaskType["SEASONAL"] = "seasonal";
})(TaskType || (exports.TaskType = TaskType = {}));
var TaskEvidenceType;
(function (TaskEvidenceType) {
    TaskEvidenceType["PHOTO"] = "photo";
    TaskEvidenceType["CHECKLIST"] = "checklist";
    TaskEvidenceType["COMMENT"] = "comment";
    TaskEvidenceType["TIMESTAMP"] = "timestamp";
    TaskEvidenceType["SIGNATURE"] = "signature";
    TaskEvidenceType["VOICE_NOTE"] = "voice_note";
    TaskEvidenceType["DOCUMENT"] = "document";
    TaskEvidenceType["LOCATION_CONFIRMATION"] = "location_confirmation";
    TaskEvidenceType["RESULT_FIELD"] = "result_field";
})(TaskEvidenceType || (exports.TaskEvidenceType = TaskEvidenceType = {}));
var PhotoKind;
(function (PhotoKind) {
    PhotoKind["BEFORE"] = "before";
    PhotoKind["AFTER"] = "after";
    PhotoKind["DEFECT"] = "defect";
    PhotoKind["PROOF"] = "proof";
    PhotoKind["ADDITIONAL"] = "additional";
})(PhotoKind || (exports.PhotoKind = PhotoKind = {}));
var ReviewStatus;
(function (ReviewStatus) {
    ReviewStatus["PENDING"] = "pending";
    ReviewStatus["APPROVED"] = "approved";
    ReviewStatus["REJECTED"] = "rejected";
    ReviewStatus["NOT_REQUIRED"] = "not_required";
})(ReviewStatus || (exports.ReviewStatus = ReviewStatus = {}));
var NotificationChannel;
(function (NotificationChannel) {
    NotificationChannel["PUSH"] = "push";
    NotificationChannel["EMAIL"] = "email";
    NotificationChannel["IN_APP"] = "in_app";
})(NotificationChannel || (exports.NotificationChannel = NotificationChannel = {}));
