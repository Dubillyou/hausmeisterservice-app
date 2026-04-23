const crypto = require("crypto");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

function hash(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

async function main() {
  const permissionCodes = [
    ["users.read", "users", "read"],
    ["users.write", "users", "write"],
    ["persons.read", "persons", "read"],
    ["persons.write", "persons", "write"],
    ["objects.read", "objects", "read"],
    ["objects.write", "objects", "write"],
    ["assignments.read", "assignments", "read"],
    ["assignments.write", "assignments", "write"],
    ["modules.read", "modules", "read"],
    ["modules.write", "modules", "write"],
    ["audit.read", "audit", "read"],
  ];

  for (const [code, resource, action] of permissionCodes) {
    await prisma.permission.upsert({
      where: { code },
      update: {},
      create: { code, resource, action, description: code },
    });
  }

  const roleMap = {
    superadmin: ["users.read", "users.write", "persons.read", "persons.write", "objects.read", "objects.write", "assignments.read", "assignments.write", "modules.read", "modules.write", "audit.read"],
    administration: ["users.read", "persons.read", "persons.write", "objects.read", "objects.write", "assignments.read", "assignments.write", "modules.read", "modules.write", "audit.read"],
    object_manager: ["persons.read", "objects.read", "assignments.read", "modules.read"],
    deputy: ["persons.read", "objects.read", "assignments.read", "modules.read"],
    external_provider: ["objects.read"],
  };

  for (const [code, permissions] of Object.entries(roleMap)) {
    const role = await prisma.role.upsert({
      where: { code },
      update: {},
      create: { code, name: code },
    });

    for (const permissionCode of permissions) {
      const permission = await prisma.permission.findUniqueOrThrow({ where: { code: permissionCode } });
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId: permission.id,
        },
      });
    }
  }

  const people = await Promise.all([
    prisma.person.upsert({
      where: { personNumber: "PRS-0001" },
      update: {},
      create: { personNumber: "PRS-0001", kind: "admin_staff", firstName: "Sina", lastName: "Admin", displayName: "Sina Admin", email: "superadmin@example.com" },
    }),
    prisma.person.upsert({
      where: { personNumber: "PRS-0002" },
      update: {},
      create: { personNumber: "PRS-0002", kind: "admin_staff", firstName: "Vera", lastName: "Verwaltung", displayName: "Vera Verwaltung", email: "verwaltung@example.com" },
    }),
    prisma.person.upsert({
      where: { personNumber: "PRS-0003" },
      update: {},
      create: { personNumber: "PRS-0003", kind: "employee", firstName: "Max", lastName: "Objekt", displayName: "Max Objekt", email: "objekt@example.com" },
    }),
    prisma.person.upsert({
      where: { personNumber: "PRS-0004" },
      update: {},
      create: { personNumber: "PRS-0004", kind: "employee", firstName: "Nora", lastName: "Vertretung", displayName: "Nora Vertretung", email: "vertretung@example.com" },
    }),
    prisma.person.upsert({
      where: { personNumber: "PRS-0005" },
      update: {},
      create: { personNumber: "PRS-0005", kind: "internal_no_login", firstName: "Ines", lastName: "Intern", displayName: "Ines Intern" },
    }),
  ]);

  async function ensureUser(person, email, roleCode) {
    const user = await prisma.user.upsert({
      where: { email },
      update: { personId: person.id, status: "active" },
      create: {
        email,
        personId: person.id,
        status: "active",
        passwordHash: hash("ChangeMe123!"),
      },
    });

    const role = await prisma.role.findUniqueOrThrow({ where: { code: roleCode } });
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: user.id,
          roleId: role.id,
        },
      },
      update: {},
      create: {
        userId: user.id,
        roleId: role.id,
      },
    });

    return user;
  }

  const [superadminUser, adminUser, managerUser, deputyUser] = await Promise.all([
    ensureUser(people[0], "superadmin@example.com", "superadmin"),
    ensureUser(people[1], "verwaltung@example.com", "administration"),
    ensureUser(people[2], "objekt@example.com", "object_manager"),
    ensureUser(people[3], "vertretung@example.com", "deputy"),
  ]);

  const objectA = await prisma.object.upsert({
    where: { objectNumber: "OBJ-0001" },
    update: {},
    create: {
      objectNumber: "OBJ-0001",
      name: "MFH Lindenstrasse 12",
      address: "Lindenstrasse 12, 10115 Berlin",
      type: "Mehrfamilienhaus",
      primaryPersonId: people[2].id,
      deputyPersonId: people[3].id,
      notes: "Pilotobjekt mit Fokus Reinigung und Muell.",
    },
  });

  const objectB = await prisma.object.upsert({
    where: { objectNumber: "OBJ-0002" },
    update: {},
    create: {
      objectNumber: "OBJ-0002",
      name: "Gewerbepark Nord",
      address: "Industriestrasse 4, 20095 Hamburg",
      type: "Gewerbeobjekt",
      primaryPersonId: people[2].id,
      notes: "Pilotobjekt mit Technik- und Vertragsfokus.",
    },
  });

  for (const [objectId, moduleCode] of [
    [objectA.id, "CLEANING"],
    [objectA.id, "WASTE"],
    [objectA.id, "DOCUMENTS"],
    [objectB.id, "MAINTENANCE"],
    [objectB.id, "CONTRACTS"],
    [objectB.id, "DEFECTS"],
    [objectB.id, "ARCHIVE"],
  ]) {
    await prisma.objectModule.upsert({
      where: { objectId_moduleType: { objectId, moduleType: moduleCode } },
      update: {},
      create: { objectId, moduleType: moduleCode, enabled: true },
    });
  }

  for (const assignment of [
    { objectId: objectA.id, userId: managerUser.id, personId: people[2].id, roleType: "PRIMARY" },
    { objectId: objectA.id, userId: deputyUser.id, personId: people[3].id, roleType: "DEPUTY" },
    { objectId: objectA.id, userId: adminUser.id, personId: people[1].id, roleType: "OTHER" },
    { objectId: objectB.id, userId: managerUser.id, personId: people[2].id, roleType: "PRIMARY" },
    { objectId: objectB.id, personId: people[4].id, roleType: "OTHER" },
  ]) {
    await prisma.objectAssignment.create({ data: assignment }).catch(() => undefined);
  }

  const checklist = await prisma.taskChecklistTemplate.upsert({
    where: { code_version: { code: "staircase_control", version: 1 } },
    update: {},
    create: { code: "staircase_control", version: 1, name: "Treppenhauskontrolle", scope: "Treppenhaus" },
  });

  for (const item of [
    { itemKey: "stairs_clean", label: "Treppenhaus sauber", itemType: "checkbox", sortOrder: 1, isRequired: true },
    { itemKey: "issues_found", label: "Auffaelligkeiten vorhanden", itemType: "checkbox", sortOrder: 2, isRequired: true },
  ]) {
    await prisma.taskChecklistItem.upsert({
      where: { templateId_itemKey: { templateId: checklist.id, itemKey: item.itemKey } },
      update: {},
      create: { templateId: checklist.id, ...item },
    });
  }

  const templates = [
    {
      code: "trash_outbound_basic",
      name: "Muelltonnen rausstellen",
      sourceModule: "WASTE",
      taskType: "recurring",
      defaultTitle: "Muelltonnen rausstellen",
      requiresReview: false,
      evidenceSchema: {
        requiredFields: [
          { type: "photo", photoKind: "proof", minCount: 1 },
          { type: "timestamp", required: true },
        ],
      },
    },
    {
      code: "staircase_control_weekly",
      name: "Treppenhauskontrolle",
      sourceModule: "CLEANING",
      taskType: "control",
      defaultTitle: "Treppenhauskontrolle",
      requiresReview: true,
      checklistTemplateId: checklist.id,
      evidenceSchema: {
        requiredFields: [
          { type: "checklist", required: true, checklistItemKeys: ["stairs_clean", "issues_found"] },
          { type: "photo", photoKind: "proof", minCount: 2 },
        ],
        conditionalFields: [
          {
            when: { checklistItemKey: "issues_found", equals: true },
            require: [{ type: "comment", required: true, role: "issue_comment" }],
          },
        ],
      },
    },
    {
      code: "maintenance_room_check",
      name: "Technikraum pruefen",
      sourceModule: "MAINTENANCE",
      taskType: "control",
      defaultTitle: "Technikraum pruefen",
      requiresReview: true,
      evidenceSchema: {
        requiredFields: [
          { type: "photo", photoKind: "proof", minCount: 1 },
          { type: "comment", required: true, role: "summary" },
        ],
      },
    },
  ];

  for (const template of templates) {
    await prisma.taskTemplate.upsert({
      where: { code: template.code },
      update: {},
      create: template,
    });
  }

  const trashTemplate = await prisma.taskTemplate.findUniqueOrThrow({ where: { code: "trash_outbound_basic" } });
  const stairTemplate = await prisma.taskTemplate.findUniqueOrThrow({ where: { code: "staircase_control_weekly" } });

  await prisma.recurringTask.upsert({
    where: { id: "recurring-trash-1" },
    update: {},
    create: {
      id: "recurring-trash-1",
      objectId: objectA.id,
      taskTemplateId: trashTemplate.id,
      sourceModule: "WASTE",
      recurrenceRule: "RRULE:FREQ=WEEKLY;BYDAY=MO,TH",
      startsAt: new Date(),
      nextRunAt: new Date(),
      assignedPersonId: people[2].id,
    },
  });

  await prisma.recurringTask.upsert({
    where: { id: "recurring-stair-1" },
    update: {},
    create: {
      id: "recurring-stair-1",
      objectId: objectA.id,
      taskTemplateId: stairTemplate.id,
      sourceModule: "CLEANING",
      recurrenceRule: "RRULE:FREQ=WEEKLY;BYDAY=TU",
      startsAt: new Date(),
      nextRunAt: new Date(),
      assignedPersonId: people[2].id,
    },
  });

  const now = new Date();
  await prisma.taskInstance.upsert({
    where: { taskNumber: "TSK-2026-00001" },
    update: {},
    create: {
      taskNumber: "TSK-2026-00001",
      objectId: objectA.id,
      taskTemplateId: trashTemplate.id,
      recurringTaskId: "recurring-trash-1",
      sourceType: "waste_calendar",
      taskType: "recurring",
      title: "Muelltonnen rausstellen",
      status: "open",
      plannedFor: now,
      dueAt: now,
      assignedPersonId: people[2].id,
      requiresReview: false,
    },
  });

  await prisma.taskInstance.upsert({
    where: { taskNumber: "TSK-2026-00002" },
    update: {
      status: "submitted_for_review",
      requiresReview: true,
    },
    create: {
      taskNumber: "TSK-2026-00002",
      objectId: objectA.id,
      taskTemplateId: stairTemplate.id,
      recurringTaskId: "recurring-stair-1",
      sourceType: "cleaning_plan",
      taskType: "control",
      title: "Treppenhauskontrolle",
      status: "submitted_for_review",
      plannedFor: now,
      dueAt: now,
      assignedPersonId: people[2].id,
      requiresReview: true,
    },
  });

  await prisma.taskInstance.upsert({
    where: { taskNumber: "TSK-2026-00003" },
    update: {},
    create: {
      taskNumber: "TSK-2026-00003",
      objectId: objectB.id,
      sourceType: "manual",
      taskType: "one_time",
      title: "Aussenanlage Sichtkontrolle",
      status: "planned",
      plannedFor: now,
      dueAt: now,
      assignedPersonId: people[4].id,
      requiresReview: true,
    },
  });

  const trashTask = await prisma.taskInstance.findUniqueOrThrow({ where: { taskNumber: "TSK-2026-00001" } });
  const staircaseTask = await prisma.taskInstance.findUniqueOrThrow({ where: { taskNumber: "TSK-2026-00002" } });

  await prisma.taskProtocol.deleteMany({ where: { taskInstanceId: staircaseTask.id } });
  await prisma.taskSubmission.deleteMany({ where: { taskInstanceId: staircaseTask.id } });
  await prisma.taskEvidence.deleteMany({ where: { taskInstanceId: staircaseTask.id } });
  await prisma.taskStatusHistory.deleteMany({
    where: { taskInstanceId: { in: [trashTask.id, staircaseTask.id] } },
  });

  await prisma.taskStatusHistory.createMany({
    data: [
      {
        taskInstanceId: trashTask.id,
        toStatus: "open",
        reasonCode: "seed.task.created",
      },
      {
        taskInstanceId: staircaseTask.id,
        toStatus: "open",
        reasonCode: "seed.task.created",
      },
      {
        taskInstanceId: staircaseTask.id,
        fromStatus: "open",
        toStatus: "in_progress",
        reasonCode: "seed.task.started",
      },
      {
        taskInstanceId: staircaseTask.id,
        fromStatus: "in_progress",
        toStatus: "submitted_for_review",
        reasonCode: "seed.task.submitted",
      },
    ],
  });

  await prisma.taskEvidence.createMany({
    data: [
      {
        taskInstanceId: staircaseTask.id,
        objectId: objectA.id,
        evidenceType: "checklist",
        valueJson: {
          stairs_clean: true,
          issues_found: true,
        },
        uploadedByPersonId: people[2].id,
        uploadedByUserId: managerUser.id,
      },
      {
        taskInstanceId: staircaseTask.id,
        objectId: objectA.id,
        evidenceType: "photo",
        photoKind: "proof",
        storageKey: "objects/OBJ-0001/tasks/TSK-2026-00002/proof-1.jpg",
        fileName: "proof-1.jpg",
        uploadedByPersonId: people[2].id,
        uploadedByUserId: managerUser.id,
      },
      {
        taskInstanceId: staircaseTask.id,
        objectId: objectA.id,
        evidenceType: "photo",
        photoKind: "proof",
        storageKey: "objects/OBJ-0001/tasks/TSK-2026-00002/proof-2.jpg",
        fileName: "proof-2.jpg",
        uploadedByPersonId: people[2].id,
        uploadedByUserId: managerUser.id,
      },
      {
        taskInstanceId: staircaseTask.id,
        objectId: objectA.id,
        evidenceType: "comment",
        commentText: "Schmutz und Werbeflyer im Eingangsbereich festgestellt.",
        valueJson: { role: "issue_comment" },
        uploadedByPersonId: people[2].id,
        uploadedByUserId: managerUser.id,
      },
    ],
  });

  await prisma.taskSubmission.create({
    data: {
      taskInstanceId: staircaseTask.id,
      submittedByUserId: managerUser.id,
      submittedByPersonId: people[2].id,
      submissionType: "review_request",
      validationResult: {
        validationPassed: true,
        missingRequirements: [],
        submittedAt: now.toISOString(),
      },
      comment: "Bitte pruefen. Auffaelligkeiten wurden dokumentiert.",
      reviewStatus: "pending",
    },
  }).catch(() => undefined);

  await prisma.notification.create({
    data: {
      objectId: objectA.id,
      taskInstanceId: staircaseTask.id,
      recipientUserId: managerUser.id,
      type: "task_due_today",
      channel: "in_app",
      payload: { title: "Treppenhauskontrolle heute faellig" },
    },
  }).catch(() => undefined);

  await prisma.calendarFeed.create({
    data: {
      userId: managerUser.id,
      secretTokenHash: hash("feed-token-objekt-manager"),
      tokenHint: "feed-...ager",
    },
  }).catch(() => undefined);

  await prisma.auditLog.create({
    data: {
      actorUserId: superadminUser.id,
      actorPersonId: people[0].id,
      objectId: objectA.id,
      entityType: "object",
      entityId: objectA.id,
      action: "seed.object.created",
      afterJson: { source: "seed" },
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
