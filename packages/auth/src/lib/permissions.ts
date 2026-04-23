export const permissions = {
  objectsRead: "objects.read",
  objectsWrite: "objects.write",
  tasksRead: "tasks.read",
  tasksWrite: "tasks.write",
  tasksReview: "tasks.review",
  reportsExport: "reports.export",
  archiveRead: "archive.read",
  feedsManage: "feeds.manage",
  usersManage: "users.manage",
  auditRead: "audit.read",
} as const;

export type PermissionCode = (typeof permissions)[keyof typeof permissions];
